<p align="center">
  <img src="docs/images/readme/banner.jpg" alt="Westcat Goes East: Smudge the cat, sitting on a boardroom table" width="100%" />
</p>

---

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

<div align="center"> <img src="docs/images/readme/smudge_sit.gif" width="160" height="160" alt="Smudge, sitting" /> </div>

<p align="center">
<strong><a href="https://github.com/westkitty/Westcat_Goes_East/releases/latest/download/Westcat-Goes-East.dmg">Download the game for Mac</a></strong>
</p>

---

<h2 align="center">Westcat Goes East</h2>

---

## What This Is

A pixel-art platform game about Smudge, a cat who walks out of a meeting and keeps going.

That is all you should know before you play it.

---

## Install

**First, download it:** [Westcat-Goes-East.dmg](https://github.com/westkitty/Westcat_Goes_East/releases/latest/download/Westcat-Goes-East.dmg)

You need to be signed in to GitHub, or the link won't work. Let it land in your Downloads folder.

Then pick one of these.

### Option 1: One command (quickest)

1. Open **Terminal**. Press `⌘ Space`, type `Terminal`, press Return.
2. Copy this, paste it in, and press Return:

```bash
hdiutil attach -quiet -nobrowse ~/Downloads/Westcat-Goes-East.dmg && ditto "/Volumes/Westcat Goes East/Westcat Goes East.app" "/Applications/Westcat Goes East.app" && hdiutil detach -quiet "/Volumes/Westcat Goes East" && xattr -dr com.apple.quarantine "/Applications/Westcat Goes East.app" && open "/Applications/Westcat Goes East.app"
```

It puts the game in Applications, tells the Mac you trust it, and opens it.

### Option 2: No Terminal

1. Open the file you downloaded.
2. Drag **Westcat Goes East** onto the **Applications** folder beside it.
3. Open it from Applications. The Mac will say it can't check it. Click **Done**.
4. Open **System Settings**, then **Privacy & Security**. Scroll down and click **Open Anyway**.

You only do that once. After that it just opens.

> **Why does the Mac complain?** The game is homemade. It hasn't been through Apple's paid checking service, so the Mac asks you to say it's all right.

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

<div align="center"> <img src="docs/images/readme/smudge_stretch.gif" width="160" height="160" alt="Smudge, stretching" /> </div>

---

## If Something Goes Wrong

| What you see | What to do |
| :-- | :-- |
| The download link says 404 | Sign in to GitHub, and accept the invitation to this repository first. |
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

No build step: plain JavaScript modules and Canvas2D, wrapped in a small Swift app for the Mac.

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

<div align="center"> <img src="docs/images/readme/smudge_sleep.gif" width="160" height="160" alt="Smudge, asleep" /> </div>

<p align="center">
Made by <strong>Stinky Weasel Productions</strong>.
</p>
<p align="center">
The meeting is still going.
</p>
