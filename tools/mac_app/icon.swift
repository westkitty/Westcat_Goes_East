// Draws the 1024 px app icon from the game's own art: icon.swift <backdrop> <portrait> <out.png>
import AppKit

let a = CommandLine.arguments
func load(_ p: String) -> CGImage { NSBitmapImageRep(data: try! Data(contentsOf: URL(fileURLWithPath: p)))!.cgImage! }
let back = load(a[1]), cat = load(a[2])
let g = CGContext(data: nil, width: 1024, height: 1024, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!,
                  bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
let tile = CGRect(x: 100, y: 100, width: 824, height: 824)
g.addPath(CGPath(roundedRect: tile, cornerWidth: 186, cornerHeight: 186, transform: nil))
g.clip()
g.interpolationQuality = .none
let h = 824.0, w = h * Double(back.width) / Double(back.height)
g.draw(back, in: CGRect(x: 512 - w * 0.5, y: 100, width: w, height: h))
// Head and shoulders, looking straight at you.
g.interpolationQuality = .high
let cw = 850.0, ch = cw * Double(cat.height) / Double(cat.width)
g.setShadow(offset: CGSize(width: 0, height: -8), blur: 34, color: CGColor(red: 0.1, green: 0.05, blue: 0.1, alpha: 0.55))
g.draw(cat, in: CGRect(x: 512 - cw * 0.435, y: 875 - ch, width: cw, height: ch))
try! NSBitmapImageRep(cgImage: g.makeImage()!).representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: a[3]))
