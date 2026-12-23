// West Cat Goes East, in its own fullscreen window.
// The game's files sit inside the app. A tiny server hands them to the window; it answers this Mac only.
import AppKit
import GameController
import Network
import WebKit

/// Fixed, because saved games belong to this address. Changing it would lose them.
let port: UInt16 = 47826
let site = Bundle.main.resourceURL!.appendingPathComponent("game").standardizedFileURL

final class FileServer {
    private var listener: NWListener?
    private let queue = DispatchQueue(label: "files", attributes: .concurrent)
    private let types = ["html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "css": "text/css; charset=utf-8",
                         "json": "application/json", "png": "image/png", "jpg": "image/jpeg", "webp": "image/webp", "svg": "image/svg+xml",
                         "mp4": "video/mp4", "mp3": "audio/mpeg", "wav": "audio/wav", "ttf": "font/ttf", "woff2": "font/woff2"]

    func start(_ done: @escaping (Bool) -> Void) {
        let options = NWParameters.tcp
        options.requiredLocalEndpoint = .hostPort(host: "127.0.0.1", port: NWEndpoint.Port(rawValue: port)!)
        options.allowLocalEndpointReuse = true
        guard let listener = try? NWListener(using: options) else { return done(false) }
        self.listener = listener
        listener.stateUpdateHandler = { state in
            switch state {
            case .ready: DispatchQueue.main.async { done(true) }
            case .failed: DispatchQueue.main.async { done(false) }
            default: break
            }
        }
        listener.newConnectionHandler = { [weak self] connection in
            guard let self else { return }
            connection.start(queue: DispatchQueue(label: "connection", target: self.queue))
            self.read(connection, Data())
        }
        listener.start(queue: queue)
    }

    private func read(_ c: NWConnection, _ sofar: Data) {
        c.receive(minimumIncompleteLength: 1, maximumLength: 65536) { data, _, ended, error in
            var all = sofar
            if let data { all.append(data) }
            if let end = all.range(of: Data("\r\n\r\n".utf8)) {
                self.answer(c, String(decoding: all[..<end.lowerBound], as: UTF8.self), rest: Data(all[end.upperBound...]))
            } else if ended || error != nil || all.count > 65536 {
                c.cancel()
            } else {
                self.read(c, all)
            }
        }
    }

    private func answer(_ c: NWConnection, _ head: String, rest: Data) {
        let lines = head.components(separatedBy: "\r\n")
        let first = lines[0].split(separator: " ")
        guard first.count >= 2, first[0] == "GET" || first[0] == "HEAD" else { return send(c, "405 Method Not Allowed", [:], nil, rest) }
        var path = String(first[1]).components(separatedBy: "?")[0].removingPercentEncoding ?? "/"
        if path.hasSuffix("/") { path += "index.html" }
        let file = site.appendingPathComponent(path).standardizedFileURL
        guard file.path.hasPrefix(site.path + "/"), let body = try? Data(contentsOf: file, options: .mappedIfSafe) else {
            return send(c, "404 Not Found", [:], nil, rest)
        }
        var headers = ["Content-Type": types[file.pathExtension.lowercased()] ?? "application/octet-stream",
                       "Accept-Ranges": "bytes", "Cache-Control": "no-cache"]
        // Films ask for a piece at a time.
        let asked = lines.dropFirst().first { $0.lowercased().hasPrefix("range:") }
        if let asked, let spec = asked.components(separatedBy: "bytes=").last, asked.contains("bytes="), !body.isEmpty {
            let parts = spec.components(separatedBy: ",")[0].components(separatedBy: "-")
            var from = Int(parts[0].trimmingCharacters(in: .whitespaces))
            var to = parts.count > 1 ? Int(parts[1].trimmingCharacters(in: .whitespaces)) : nil
            if from == nil, let tail = to { from = max(0, body.count - tail); to = nil }
            let start = from ?? 0
            let end = min(to ?? body.count - 1, body.count - 1)
            guard start >= 0, start <= end else {
                return send(c, "416 Range Not Satisfiable", ["Content-Range": "bytes */\(body.count)"], nil, rest)
            }
            headers["Content-Range"] = "bytes \(start)-\(end)/\(body.count)"
            return send(c, "206 Partial Content", headers, body.subdata(in: start..<(end + 1)), rest, only: first[0] == "HEAD")
        }
        send(c, "200 OK", headers, body, rest, only: first[0] == "HEAD")
    }

    private func send(_ c: NWConnection, _ status: String, _ headers: [String: String], _ body: Data?, _ rest: Data, only: Bool = false) {
        var out = "HTTP/1.1 \(status)\r\nContent-Length: \(body?.count ?? 0)\r\n"
        for (k, v) in headers { out += "\(k): \(v)\r\n" }
        var data = Data((out + "\r\n").utf8)
        if let body, !only { data.append(body) }
        c.send(content: data, completion: .contentProcessed { error in
            if error == nil { self.read(c, rest) } else { c.cancel() }
        })
    }
}

/// Escape belongs to the game (pause, skip), so it must not also drop out of fullscreen.
final class GameWindow: NSWindow {
    override func cancelOperation(_ sender: Any?) {}
}

final class App: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler, WKDownloadDelegate {
    let server = FileServer()
    var window: GameWindow!
    var web: WKWebView!
    var awake: NSObjectProtocol?
    var light: GCColor?

    func applicationDidFinishLaunching(_ note: Notification) {
        buildMenu()
        let setup = WKWebViewConfiguration()
        setup.mediaTypesRequiringUserActionForPlayback = []
        setup.userContentController.add(self, name: "pad")
        web = WKWebView(frame: .zero, configuration: setup)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.underPageBackgroundColor = .black
        window = GameWindow(contentRect: NSRect(x: 0, y: 0, width: 1280, height: 720),
                            styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        window.title = "West Cat Goes East"
        window.backgroundColor = .black
        window.contentMinSize = NSSize(width: 640, height: 360)
        window.collectionBehavior = [.fullScreenPrimary]
        window.isReleasedWhenClosed = false
        window.contentView = web
        window.center()
        window.makeKeyAndOrderFront(nil)
        window.makeFirstResponder(web)
        NSApp.activate(ignoringOtherApps: true)
        awake = ProcessInfo.processInfo.beginActivity(options: [.userInitiated, .idleDisplaySleepDisabled], reason: "Playing")
        // The pointer gets out of the way while he is playing with keys.
        NSEvent.addLocalMonitorForEvents(matching: .keyDown) { event in
            NSCursor.setHiddenUntilMouseMoves(true)
            return event
        }
        watchControllers()
        server.start { [weak self] ok in
            guard let self else { return }
            guard ok else { return self.stop("Something else on this Mac is using the game's connection (port \(port)). Close it, or restart the Mac, and try again.") }
            self.web.load(URLRequest(url: URL(string: "http://127.0.0.1:\(port)/")!))
        }
        DispatchQueue.main.async { self.window.toggleFullScreen(nil) }
    }

    /// The window's own controller support covers everything but two buttons on a PlayStation pad:
    /// the touchpad click never reaches the page, and macOS holds on to Share for screenshots.
    private func watchControllers() {
        func wire(_ pad: GCController) {
            if let light { pad.light?.color = light }
            pad.physicalInputProfile.buttons[GCInputButtonOptions]?.preferredSystemGestureState = .disabled
            pad.physicalInputProfile.buttons[GCInputDualShockTouchpadButton]?.pressedChangedHandler = { [weak self] _, _, down in
                self?.web.evaluateJavaScript("window.dispatchEvent(new CustomEvent('westcat-touchpad', { detail: \(down) }))")
            }
        }
        GCController.controllers().forEach(wire)
        NotificationCenter.default.addObserver(forName: .GCControllerDidConnect, object: nil, queue: .main) { note in
            if let pad = note.object as? GCController { wire(pad) }
        }
    }

    /// The game says what colour the place is; the light on the front of the pad follows.
    func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "pad", let body = message.body as? [String: Any], let v = body["light"] as? [NSNumber], v.count == 3 else { return }
        light = GCColor(red: v[0].floatValue, green: v[1].floatValue, blue: v[2].floatValue)
        for pad in GCController.controllers() { pad.light?.color = light! }
    }

    func stop(_ why: String) {
        let alert = NSAlert()
        alert.messageText = "West Cat Goes East couldn't start"
        alert.informativeText = why
        alert.runModal()
        NSApp.terminate(nil)
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ app: NSApplication) -> Bool { true }
    /// macOS has shut the page, usually to get memory back. Back to his last lantern; twice in a minute, start from the beginning.
    var shutAt = Date.distantPast
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        let again = Date().timeIntervalSince(shutAt) < 60
        shutAt = Date()
        NSLog("West Cat: the page was shut by the system%@", again ? ", again" : "")
        webView.load(URLRequest(url: URL(string: "http://127.0.0.1:\(port)/\(again ? "" : "?back")")!))
    }

    /// The window only ever shows the game; any outside link opens in the normal browser.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if action.shouldPerformDownload { return decisionHandler(.download) }
        guard let url = action.request.url, url.scheme?.hasPrefix("http") == true, url.host != "127.0.0.1" else { return decisionHandler(.allow) }
        if action.navigationType == .linkActivated { NSWorkspace.shared.open(url) }
        decisionHandler(.cancel)
    }
    func webView(_ webView: WKWebView, createWebViewWith c: WKWebViewConfiguration, for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url, url.scheme == "https" { NSWorkspace.shared.open(url) }
        return nil
    }
    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let alert = NSAlert()
        alert.messageText = message
        alert.addButton(withTitle: "OK")
        alert.addButton(withTitle: "Cancel")
        completionHandler(alert.runModal() == .alertFirstButtonReturn)
    }

    /// "Save a copy" in the album: he says where it goes.
    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) { download.delegate = self }
    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        let panel = NSSavePanel()
        panel.nameFieldStringValue = suggestedFilename
        panel.beginSheetModal(for: window) { answer in
            guard answer == .OK, let to = panel.url else { return completionHandler(nil) }
            // The panel has already asked about replacing; a download can't write over a file itself.
            if FileManager.default.fileExists(atPath: to.path) { try? FileManager.default.trashItem(at: to, resultingItemURL: nil) }
            completionHandler(to)
        }
    }

    private func buildMenu() {
        let bar = NSMenu()
        func add(_ title: String, _ items: [NSMenuItem]) {
            let holder = NSMenuItem()
            holder.submenu = NSMenu(title: title)
            items.forEach { holder.submenu!.addItem($0) }
            bar.addItem(holder)
        }
        let full = NSMenuItem(title: "Full Screen", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f")
        full.keyEquivalentModifierMask = [.command, .control]
        add("West Cat Goes East", [
            NSMenuItem(title: "Hide", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h"),
            .separator(),
            NSMenuItem(title: "Quit West Cat Goes East", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q"),
        ])
        add("Window", [full, NSMenuItem(title: "Close", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")])
        NSApp.mainMenu = bar
    }
}

let app = NSApplication.shared
let delegate = App()
app.delegate = delegate
app.setActivationPolicy(.regular)
app.run()
