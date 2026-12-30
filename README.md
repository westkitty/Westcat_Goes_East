<p align="center">
  <img src="docs/images/title.png" alt="Westcat Goes East" width="640" />
</p>

<div align="center">

![Platform](https://img.shields.io/badge/Platform-macOS%2013+-lightgrey.svg)
![Arch](https://img.shields.io/badge/Mac-Apple%20Silicon-orange.svg)
![Players](https://img.shields.io/badge/Players-1-blue.svg)
![Controller](https://img.shields.io/badge/Controller-Recommended-8A2BE2.svg)
![Online](https://img.shields.io/badge/Internet-Not%20needed-brightgreen.svg)

</div>

<p align="center">
A cat had a meeting.
</p>
<p align="center">
He left.
</p>

<p align="center">
<strong><a href="https://westkitty.github.io/Westcat_Goes_East/">Play Westcat Goes East in your browser</a></strong>
</p>
<p align="center">
<strong><a href="https://github.com/westkitty/Westcat_Goes_East/releases/latest/download/Westcat-Goes-East.dmg">Download the game for Mac (v6.0)</a></strong>
</p>

---

## What This Is

A pixel-art platform game about Smudge, a cat who walks out of a meeting and keeps going.

That is all you should know before you play it.

---

## Play in your browser

Open **[Westcat Goes East](https://westkitty.github.io/Westcat_Goes_East/)**. The website is the full browser game from the current public source; no install or GitHub sign-in is required. It uses the same game code and assets as the source release, including the current title-film corrections. Turn sound on when the game asks, and use the keyboard, controller, or on-screen controls. An internet connection is needed for the first load; the browser can keep assets it has already fetched for offline play.

## Install on Mac

**First, download it:** [Westcat-Goes-East.dmg](https://github.com/westkitty/Westcat_Goes_East/releases/latest/download/Westcat-Goes-East.dmg)

The release is public; no GitHub sign-in is required. Let it land in your Downloads folder.

Then pick one of these.

### Option 1: One command (quickest)

1. Open **Terminal**. Press `⌘ Space`, type `Terminal`, press Return.
2. Copy this, paste it in, and press Return:

```bash
test ! -e "/Applications/Westcat Goes East.app" && hdiutil attach -quiet -nobrowse ~/Downloads/Westcat-Goes-East.dmg && ditto "/Volumes/Westcat Goes East/Westcat Goes East.app" "/Applications/Westcat Goes East.app" && hdiutil detach -quiet "/Volumes/Westcat Goes East" && open "/Applications/Westcat Goes East.app"
```

This installs a first copy without replacing an existing app. If macOS requests approval, use the trusted-source steps below.

### Option 2: No Terminal

1. Open the file you downloaded.
2. Drag **Westcat Goes East** onto the **Applications** folder beside it.
3. Open it from Applications. The Mac will say it can't check it. Click **Done**.
4. Open **System Settings**, then **Privacy & Security**. Scroll down and click **Open Anyway**.

You only do that once. After that it just opens.

> **Why does the Mac complain?** The game is homemade and has not been notarized by Apple. Only approve it if you trust its source.

---

## What You Need

- A Mac with an Apple chip (M1 or newer)
- macOS 13 or later
- About 500 MB free while installing
- A controller, if you have one. The keyboard works too.

Turn the sound on.

---

## Controls

| | PlayStation controller | Keyboard |
| :-- | :-- | :-- |
| **Move** | Left stick or D-pad | Arrow keys, or A and D |
| **Jump** | Cross | Space |
| **Yowl** | Square | X |
| **Dash** (once you have it) | Triangle or R1 | Shift |
| **Run** | Hold R2 | Hold V |
| **Pause** | Options | Esc |

An Xbox controller works too. Everything can be changed in **Settings**.

**To connect a PlayStation 4 controller:** hold **Share** and the **PS** button together until the light flashes. Then on the Mac, open **System Settings**, then **Bluetooth**, and choose it.

---

## Good to Know

- **It saves by itself.** Close it whenever you like, then choose **Continue**.
- **It fills the screen.** Press `⌃ ⌘ F` for a window, and `⌘ Q` to quit.
- **It works offline.** Nothing you do in it is sent anywhere.
- **You can make it easier** in Settings: bigger words, less movement on screen, slower play, or one-button play.

---

## If Something Goes Wrong

| What you see | What to do |
| :-- | :-- |
| The download link says 404 | Open the public [Releases page](https://github.com/westkitty/Westcat_Goes_East/releases/latest) to check the available file. |
| "No such file or directory" in Terminal | The download isn't in Downloads, or it has a different name. Use Option 2. |
| "Can't be opened" or "could not verify" | **System Settings**, **Privacy & Security**, **Open Anyway**. |
| The controller does nothing | Check it's connected in **Bluetooth**, then press any button on it. |
| "Something else on this Mac is using the game's connection" | Close any other copy of the game, or restart the Mac. |

**To remove it:** drag **Westcat Goes East** from Applications to the Trash.

---

<details>
<summary><strong>For developers</strong> (spoilers past this point)</summary>

<br>

The rest of this repository is the game's own source, and it gives everything away. Play it first.

No build step: plain JavaScript modules and Canvas2D, wrapped in a small Swift app for the Mac. The Pages workflow validates and publishes the current default-branch browser payload, not a separately maintained game fork. The existing v6.0 Mac download is byte-identical across the two distribution releases; see the version note in `docs/DEPLOYMENT.md`.

```bash
git clone https://github.com/westkitty/Westcat_Goes_East.git
cd Westcat_Goes_East
bash tools/mac_app/build.sh      # builds the app into ~/Applications
bash tools/mac_app/package.sh    # makes dist/Westcat-Goes-East.dmg
```

Building needs Apple's Command Line Tools (`xcode-select --install`).

To run it in a browser, and to check it:

```bash
python3 -m http.server --bind 127.0.0.1 8000   # then open http://127.0.0.1:8000/

node --test tests/test_*.mjs
python3 -m unittest discover -s tests
python3 tools/build_manifest.py --verify
```

See [LICENSE](LICENSE).

</details>

---

<p align="center">
Made by <strong>Stinky Weasel Productions</strong>.
</p>
<p align="center">
The meeting is still going.
</p>
