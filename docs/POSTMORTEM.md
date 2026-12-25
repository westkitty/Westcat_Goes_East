# Westcat Goes East: postmortem

Written 25 December 2026. It covers this conversation, from 22 to 25 December. Work before that isn't in the record I read, so it isn't judged here.

## The short answer

**We built fast and settled things late.** Most of the rework came from decisions that were made, or could have been made, on day one but weren't fixed in place until the game was already built around something else.

Four changes would have saved the most:

1. **Settle one page of facts before building:** the name, the true look of each character, the approved songs, how bosses work, and who the game is for.
2. **Play one finished level before building the other six.**
3. **Look and listen before saying yes.** Several choices were approved from my description alone.
4. **Test the real thing from the start:** the Mac app, on the kind of Mac it was going to.

## What we did, in numbers

| | |
|---|---|
| Time from first message to finished download | A little over 3 days |
| Files added or changed since the starting version | 1,022 |
| Automatic tests | 99 after the first test rooms, 697 at the end |
| Full test runs | At least 144 |
| Polish ideas I listed for you | About 290, in ten lists |
| Times you had to ask for a push, a Dock update or both | About 25 |
| Replies where I had to say the Dock game was out of date | 18 |
| Replies where I said nobody had played it, or that I couldn't say if it was fun | 26 |

These are counted from the saved conversation. The words "about" and "at least" mark the ones that depend on how you count. I can't measure how many hours each problem cost, so the order below is my judgement.

## What made it harder

### 1. The whole game was built before anyone played a level

My own plan said to build six plain test rooms, find out which were fun, and only then build levels. The rooms were built, and I asked which ones were fun. We never got an answer to that. The conversation moved on to the story, and less than 15 hours after we started, a first version of the entire game existed.

When you did play, it was the most useful thing that happened all week:

- **Your first notes** found death loops, a box trap in Level 1, blurry scenes, music that all sounded the same, and secrets nobody could find.
- **Your playthrough directive** became 76 corrections.
- **Your two recordings** became 44 more.

Some of those were one fault repeated across several levels, such as floating characters and code-drawn stand-ins. Finding them in one level first would have meant fixing them once.

**Next time:** finish one level completely, with art, music, sound and a boss. You play it. We fix it. Then it becomes the pattern for the rest.

### 2. The basic facts weren't written down in one place

| What | What happened |
|---|---|
| **Smudge's colours** | On 23 December I noted that he was painted brown while your design sheet showed grey, and kept the brown. Two days later you told me the colour was wrong and very important. By then he was brown in the title film and other finished films too, and he still is there. |
| **The name** | "Westcat" being one word came up on the last day, after the title film, app, menus and README were made. The day before, I had listed "it reads as WESTCAT" as a *fault* in the old title. |
| **Bosses** | No health bars, then beatable by hitting them, then infinite health. Each change touched all three bosses. |
| **Voices** | We wrote voice prompts, made clips and built them in, then took out all recorded voices, then put back the three that are mostly you. |
| **Captions** | Bottom, then top, then 50% bigger, then one line edge to edge, then a see-through box. |

Changing your mind is a normal part of making something, and some of these could only be judged by seeing them. The colours and the name were different: they were already true, and I should have asked.

**Next time:** fill in the start sheet at the end of this document first. If I find something that disagrees with it, I stop and ask instead of picking one and mentioning it in passing.

### 3. Things were approved without being seen or heard

- **The music.** I offered eight unused songs and told you the earlier instructions had left them out. You said yes, but I never got you to listen to them first. They went into every level, turned out to be wrong, and were taken out the next day. My notes from that time say I used songs you hadn't approved. The fairer version is that you approved my description, and I never played them for you.
- **Smudge's sprite.** I asked whether you wanted to keep a new version without showing it to you. Your answer was "You haven't shown me."
- **The coworkers' story.** I wrote three versions of it, one with an empty chair carried across the island, before you told me it should just be quick flashes. Your older notes already said about four seconds. I had read that and gone longer anyway.

The title screen went much better. You had two videos side by side, chose one, and it was done in a single reply.

**Next time:** nothing big gets a yes or no question without a picture, clip or sound attached. Two or three options, then you pick.

### 4. There were too many ideas and not enough finishing

You asked for more ideas and I kept supplying them: about 290. Nearly all went in, often before you had played the previous batch. That caused three problems:

- New work landed on top of faults we hadn't found yet.
- The game got crowded. The mountain level's start and the pier are still busier than I'd like.
- "AAA" had no finish line, so there was always another pass.

I also should have pushed back more. I often said a person needed to play it, then built the next list anyway.

**Next time:** keep a single list, ranked, with no more than ten things in progress. No new list until you've played the last batch. Agree on what "finished" means before starting.

### 5. We tested in Chrome, but you played the Mac app

The app on your Dock uses Safari's engine, and I did most of my checking in Chrome. So these reached you, or nearly reached Bryan:

- The game ran out of memory and restarted while you were at the squirrel.
- The highlight on the pause menu was invisible in the app, so the D-pad seemed dead.
- The app would only open on macOS 27.2 or later. That sat there for more than a day, and I only found it when you asked how to give the game to Bryan.

**Next time:** the app is the main test from the first day it exists. Try it on a second Mac in the first week, not the last.

### 6. How it would be delivered was decided last

A private gift for one person needs different choices from a public web game. Because we settled that late:

- The dedication sat in a public project for about ten hours before you made it private.
- Squirtle and Totodile were left out, then put in.
- The project's own history gives away the ending, so Bryan needed a separate, clean project.
- The Mac's security warning, the installer and the instructions were all last-day jobs.

**Next time:** the first question is "who gets this, how, and what mustn't they see?" Keep it private from the first day.

### 7. There were several copies of the game

There was your original folder, my working copy, the version on GitHub, the live web page and the Dock app. They were often different.

- Another AI tool ran a full bug sweep on the **old** copy, so most of that effort didn't help the real game.
- You were often one version behind on the Dock and had to ask for an update.
- Your original folder still has unsaved changes in 27 files. The working copy started from that folder, so your art and edits up to then came along. What's left mixes your older work with the other tool's changes, and I haven't separated the two.

**Next time:** one working folder, and one command that tests, saves, uploads and updates the Dock. You approve that once, at the start, for the private project. Then you never have to type "push and rebuild" again.

### 8. The same faults kept coming back

Floating characters were measured and fixed on the first night, and you found more a day later. The same happened with code-drawn stand-ins for real art, words covering things, and people standing in front of pickups. Fixes stuck once there was an automatic check covering **every** room, not just the spot you'd noticed.

**Next time:** the first time you report a fault, I look for it everywhere and add a check before calling it fixed.

### 9. Art and audio came in big batches

There were five art lists. One had 149 items. Some of what came back couldn't be used: films with the wrong-looking characters, sheets we never needed, and ten "quarterly" clips that were all the same recording.

**Next time:** make one test piece for each character or style, check it in the game, and only then order the rest. The last list was the best one: it was cut from about 50 pictures to 12, and none of those were thrown out.

### 10. One conversation carried everything

This conversation got so long that it had to be condensed 91 times. Your decisions were kept in notes, but details are easier to lose that way, and I had to keep re-reading things.

**Next time:** a fresh conversation for each stage (plan, first level, remaining levels, polish, delivery), all reading the same start sheet.

## What worked, and is worth keeping

- **Your screen recordings with you talking.** They were the best feedback in the project. I could see the spot and hear why it bothered you.
- **A separate working copy.** My work never touched your original.
- **One folder for new art,** with you telling me when it was ready.
- **Art lists with no writing in the pictures.** I added the words in the game, so there were no misspellings.
- **A scripted player that finishes every room.** It caught dead ends before you met them. It can't tell what's fun.
- **Your eye.** "Taped on", "very sloppy" and "that cannot be" were right each time, and each led to a real fix.
- **The personal parts.** The pier, the jokes and the dedication came from you, not from any list of mine.

## Who could have done what

**Me**
- Asked about anything that disagreed with your design sheets.
- Shown you things before asking you to choose.
- Stopped offering lists until you had played.
- Tested the real app sooner, and asked how the game would be delivered on day one.
- Followed my own plan to test the plain rooms first.

**You**
- Pointed me at the character sheets and approved songs at the start.
- Played for ten minutes after each stage, even if it was rough.
- Said early that it was a private gift for one person.
- Kept other AI tools pointed at the same folder.

## The order I'd use next time

1. **Start sheet.** Fill in the page below together. About half an hour.
2. **Plain test rooms.** You play them. Boring ideas get dropped here, while they're cheap.
3. **One finished level,** in the real app, on your Dock.
4. **You play it and record yourself.** We fix it until you'd happily show it to someone.
5. **Try that one level on another Mac.** This finds the delivery problems early.
6. **Build the rest,** two levels at a time, playing after each pair.
7. **Stop adding things.** From here on, only fixes.
8. **One full playthrough by you, start to finish.** Then one by someone who has never seen it.
9. **Deliver.**

## Start sheet to copy

```text
PROJECT
Exact name, spelled and spaced as it should appear:
Who it's for:
How they'll get it (file, web page, store):
Their computer and controller:
What they must not see beforehand:
Private or public:

LOOK
The one correct picture for each character (file name):
Things that must never change about them:
Art style, in one picture:

SOUND
Approved songs, listened to (file names):
Recorded voices: yes / no / only these:

RULES
What each level is about, in one line:
How bosses work:
Where words appear on screen:
How long the game should take:

NEVER
Things to leave out completely:

FINISHED MEANS
Three to five things that must be true:

WORKING
The one folder we work in:
Can I upload and update the app without asking each time? yes / no
```

## A quick way to send notes while playing

Record the screen and talk. If you'd rather type, this is enough:

```text
Where I was:
What happened:
What I expected:
How much it matters: stops me / annoys me / small
```

## Still open on this game

- It hasn't been tried on a second Mac. That includes the security warning Bryan will probably see.
- I have no record of a full start-to-finish play since the big lighting and visual passes on 25 December.
- Your original folder's unsaved changes are still there. Keep a backup of that folder until someone has checked whether anything in it is missing from the finished game.
