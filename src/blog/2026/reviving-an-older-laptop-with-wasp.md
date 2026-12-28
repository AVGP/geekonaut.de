---
title: Reviving an older laptop with WASP
date: 2026-12-28
summary: >
  I have a Thinkpad 11e Yoga and I haven't used it in a while because it felt too slow and sluggish.
  But thanks to NixOS, I could revive it with a fast, snappy Linux installation.
  For my desktop environment, I chose violence and built one based on Rust and web apps and called it WASP.
  It's so fast, it makes me so happy! Oh and I'm typing this blog post on it :)
tags:
  - computers
  - rust
  - web
  - linux
---

## TL;DR

- I have a 2020is Thinkpad 11e, fantastic form factor but a bit slow and sluggish with the preinstalled Windows.
- Being reminded [of netbooks](https://jetgirl.art/bring-back-netbooks-please/) I finally got to work to bring it back as a day-to-day device.
- I chose [NixOS](https://nixos.org) as the operating system and made sure it boots quickly, 'cause I'm impatient.
- I added a kiosk-mode program as my desktop environment. I called it _WASP_ (Web As System Platform), because all apps I'm using are web apps.
- I'm typing _this article_ on it and it's such a good time :)

## Netbooks and small devices

I have a knack for small devices. I had an [eee PC](https://en.wikipedia.org/wiki/Asus_Eee_PC) and loved it. Lightweight, small but large enough to write, surf and tinker. In 2013 I've experimented with connecting my Android tablet (a [Nexus 7](https://en.wikipedia.org/wiki/Nexus_7_%282013%29)) to a bluetooth mouse and keyboard and worked with that. While on vacation, I even wrote articles on a small Markdown editor web app I wrote for myself.
I also have a [Thinkpad 11e Yoga](https://en.wikipedia.org/wiki/ThinkPad_Yoga) that's a few years old that I got in 2020 as I wanted something smaller and easier to wrangle on the couch and during breaks on my bike rides.

I haven't used that in a while, because it felt sluggish and slow. Well, I tried to put Linux on it but the urge wasn't too big, so that never really happened. But then, [I was reminded how much fun these "netbooks" are](https://jetgirl.art/bring-back-netbooks-please/), so here we are.

![Inception! I'm taking the picture right now :D](/assets/images/post-images/thinkpad-11e-running-wasp.jpg)

I want to use this for some writing, browsing and maybe light coding every now and then. It doesn't have to do a whole lot to be useful to me. Also _look at it_, it's tiny! It folds over and even has a touchscreen with a stylus! I dunno why but I have a soft spot for small, lightweight devices. Yes, sure, I can attach a bluetooth keyboard to my phone but _a little more screen real estate_ would be nice.

![The smol Thinkpad 11e Yoga Gen 6](/assets/images/post-images/thinkpad-11e-yoga-gen6.jpg)

## Welcome, WASP!

So I sat down and put together a pretty minimal [NixOS](https://nixos.org) linux, [cage](https://www.hjdskes.nl/projects/cage/) to boot into a kiosk-mode app and WASP, the app that runs in kiosk-mode.

That app is written in Rust (because my Rust skills were...rusty.) and basically opens WebkitGTK to display a lean status bar. Everything else is built as web apps:

- An app launcher
- A markdown editor called "JotDown"
- A file explorer called "Hive"
- A code editor called "SourceSmith"
- A terminal emulator called "Shellfish"
- A todo list app called "Tasks" (yeah, feeling creative there)
- Even a little drawing & annotating app called "Trace"
- System settings control panel

![The WASP app launcher](/assets/images/post-images/wasp-launcher.png)

It boots in ~20 seconds into a useable state, SourceSmith integrates with Git, perfect. It also _forces me to focus_, because I only have a single window open at a time, so no easy switching-between-things.

That's a choice, not a lack of features, IMHO.

## It's been a journey

### First boot...or not

The first attempt at booting got me all sorts of odd issues when it tried to access the ramdisk filesystem.
I suspected something with UEFI, but it happened in legacy boot, too. I did try to see if it's the kernel loading or the initrd itself and if there's any errors... but there weren't. WTF.

Luckily, asking the toaster helped: It seems to be an issue with the UEFI LoadFile2 initrd handoff bug on Lenovo's firmware with GRUB 2.14 UEFI.
I'm only using GRUB for the live ISO anyway, I'll deffo switch to systemd-boot for the installed version. Should be faster. Alright, reverting to Grub 2.12 without that bug got me a first boot.

### A name and a "design"

While I was trying to get this system to boot into a terminal, I was thinking about how to name the whole thing.
I thought of "WARP" (Web App Runtime Project) first - but a gazillion things are called "Warp" already. So maybe WADE (Web App Desktop Environment)?
But wading sounds slow and sluggish - exactly what I _want to avoid_. Hm, how about WASP (Web As System Platform)? That sounds nice.

As I can't do graphic things if my life depended on it, I talked to the toaster to help me. I wanted something snappy, simple, geeky and somewhat cyberpunk. I think this iteration fits the bill:

![WASP design - icons and vibe](/assets/images/post-images/wasp-design-assets.png)

With a name and a linux system that boots, it was time to shake the rust off my Rust skills and put together the actual application to render my "desktop" and apps.

### Building WASP

Originally, I wanted to use [Servo](https://servo.org/) as WASP itself is also written in Rust. But unfortunately, Servo isn't ready to be your day-to-day web renderer. So I ended up using WebkitGTK instead.

I then learned about `rfkill` which I didn't encounter before. Once I activated WiFi, I was online and things started looking _good_!
For like a second. Somehow I couldn't resolve _any_ domain name. Huh? Oh, yes, right, `systemd-resolved` needs to be enabled. Whoops.

GTK then didn't wanna show things that would fit the dark theme, sigh. And then some ANSI sequences made it into the UI, too.

![ANSI shows up in places I don't want it to](/assets/images/post-images/wasp-ansi-whoopsie.jpg)

## And now - here I am, typing into JotDown on WASP!

It's so much fun to have this laptop back in action. It's fast, I can easily carry it with one hand. But it's large enough to give me the screen estate I need and the keyboard is a pleasure to type on.

![JotDown is the markdown editor I use](/assets/images/post-images/wasp-jotdown.png)

What a wild ride this has been! And if you're curious, [WASP is open source](https://tangled.org/splitti.online/wasp), of course!