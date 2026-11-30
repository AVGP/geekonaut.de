---
title: "retrodiag.geekonaut.de"
category: "Web app"
year: 2026
order: 3
externalUrl: "https://retrodiag.geekonaut.de"
repoUrl: "https://github.com/AVGP/retrodiag.geekonaut.de"
stack:
  - "javascript"
  - "web"
  - "wasm"
summary: "Diagram creator for diagrams with a vintage computer aesthetic. I use that for diagrams in the blog posts here."
---

In the blog on this site, I use diagrams often. I want these diagrams to match the retro vibe of this website, obviously and I suck very, very much at design and illustration. Like really bad.

So at first, as seen in [the wireguard article](/blog/2026/building-a-real-vpn-with-wireguard), I used AI to help me make diagrams.
Which is, in many ways, a tremendous waste of time and resources. I hated it, but I liked the visuals.

So, in order to regain control of my visuals, I built [this browser-based diagram tool](https://retrodiag.geekonaut.de).
It creates cleaner versions of diagrams that look pretty much like I want them to look. It runs in my browser, so I don't need to install something or make sure I'm on a specific machine to make a diagram.

Oh, and I don't have to argue with it to get the results I want.

> Me: Please remove the entire Instance C and Users C. Just A and B and their users. Move them so they are vertically and horizontally centered.
> 
> 🤖 Toaster: Of course. (does remove Instance and Users C, but keeps the rest stuck at the top of the diagram)
> 
> Me: Ok, now move Users A, Users B, Instance A and Instance B down towards the middle of the image.
> 
> 🤖 Toaster: Absolutely, here is the updated version with the content moved towards the middle of the image. (It is absolutely not moved anywhere.)
> 
> Me: No, that's not what I need. It is at the top right now, please move it down, to the middle.
> 
> 🤖 Toaster: Ah I see, my apologies! Here is the new diagram with the content of the diagram moved down. (It now sits at the very bottom of the image)
> 
> Me: Listen here, you lil shit. You know what I mean when I say move it down. Now move it HALF WAY between where it was and where it is now UP. So it's in the middle, with equal amounts of space above and below it.
> 
> 🤖 Toaster: Not a problem - here you go! (it's back at the top)

But yeah, this is a response to realising that I fell for "If everything I have is AI, everything looks like a good idea to use it"

(It isn't!)