---
title: GitHub - it's you, not me
date: 2026-12-09
summary: >
  After 16 years using GitHub, I feel the time has come to move on. The once-beloved platform starts to show signs of enshittification.
  Having looked into the ATmosphere, I'm moving new projects to tangled.org - lemme explain why.
tags:
  - git
  - github
  - open source
---

Github, we need to talk.

I liked you back in 2010, when I created my account. It was fresh, much nicer than hosting CVS followed by self-hosting Subversion.
Heck, it looked better and was easier to deal with than my self-hosted git repositories.

## TL;DR

- I've used (and enjoyed using) Github since 2010.
- After a few ... mismatches ... with the open source community and Github's direction and engineering priorities, I've noticed some things
- In light of my [attempt to move data where I control it](/blog/2026/decentralised-social-networks-an-introduction/), I've looked at [tangled](https://tangled.org) as a Github alternative

## Before Github

It was also exciting, because it made code feel more social. Before it, I hopped from Sourceforge to random subversion (or if they were "modern", git) mirrors, mailing lists and forums. Some people were on the mailing list, but not the forum. Some did it the other way around. Some people were only contributing through the repository.

It was fragmented and it often felt very _detached_ and _cluttered_ to stay in touch with the community around a software project.

## Social open source on Github

![My heatmap of Github activity for 2026](/assets/images/post-images/github-heatmap.jpg)

Then Github came around. They hosted your stuff for free (unless you wanted private repositories, that's what cost money back then).
There was a convention that if you had a README.md, it would render on the project homepage. They also explained how to get a copy of the code, offering git via SSH, HTTPS or just as a zip file. It showed the branches, releases and some more nice stuff.

Managing collaborators was now a matter of dealing with a simple web interface. And the power bit: Forks and pull requests.
With a click, you could get an online copy of a repository on Github, make changes to your heart's content, and then offer them to the original project through a _pull request_.

These showed up on the original repository page on Github, made code review really easy (no special tools, no special permissions needed, all in one place). This was the big one. It made contributing so easy.

## Making things easy

You could work whichever way you preferred: You can work locally on a fork, push to Github and open a pull request for the maintainers to review.
Or you can do it all in the browser: Fork, make changes, open a pull request. You can also review pull requests from others in your browser.

Continues Integration could continue to run on your own Jenkins server or whatever you used, there were hooks to automatically kick off a build when a pull request was opened or updated and the status would show up in the same web interface, so reviewers knew what's up right away.

A whole service ecosystem appeared - services integrated with Github to offer builds-as-a-service, report code coverage, outdated dependencies, known security issues and more. All hooked seamlessly into the hub: Github. The nexus of the open source community.

## Being fun, approachable, and part of the community

![The rainbow unicorn error page](/assets/images/post-images/github-unicorn.png)

Github had always had a fun personality. The Octocat and the [Octodex](https://octodex.github.com/) variations were super cute.
When DigitalOcean created [Hacktoberfest](https://hacktoberfest.com/), Github was a partner from the start.

![Hacktoberfest swag 2019](/assets/images/post-images/hacktoberfest19.jpg)

So it felt like part of our broader community. It brought together all of us, no matter the programming language.

It was where I really, _truly_ started to contribute to open source. In 2011 I made [my first pull request](https://github.com/jamieholst/selectToAutocomplete/pull/14) and the feeling when it landed and I could just use the library instead of my own fork of it was magical.

I had contributed to other projects beforehand, but I honestly don't recall it and the experience felt more _clerical_. Send an email, got comments back, iterate a bit, send it over again - "Thank you for your contribution" and _at some point_ it landed. Far less tangible than seeing it all play out in front of you, inside a browser tab on your laptop.

## The cracks start showing

Besides the irony of a central platform for a decentralised source code versioning system, it worked out fine for a long time.
Even when the "rainbow unicorn" showed up, meaning Github was down, we could keep working. People had local copies of the repository after all.
We could even ship, because our build server was outside of Github, so we could deploy no matter what. So Github continued to be a fun, quirky and practical platform.

But things changed. As I got involved with more projects, I noticed things were missing, features weren't shipping that were requested over and over again. It lead to [an open letter from open source maintainers](https://github.com/dear-github/dear-github). Eventually Github responded and shipped things that the community asked for.

A while later, [there was an open letter again](https://github.com/drop-ice/dear-github-2.0) - this time due to the involvement with ICE in the US.
In 2018, Microsoft bought Github. Microsoft doesn't exactly have a great historical record when it comes to Open Source. But hey, I thought, things can change.

But I noticed a few things I didn't like. Github offered more and more platform-specific things. Github Actions that weren't portable.
The whole issue and PR history is locked into Github, releases hosted on Github are locked into Github's CDN, a lot of bots and services only work with Github (that's not really Github's fault, tho) - the list grew.

## Looking for something else

While I will likely continue using Github as it is the hub for many projects I use and will continue to contribute to, I will make sure my projects aren't relying on it, especially it's platform-specific features.

Being a big fan of the [ATmosphere](/blog/2026/launch-into-the-atmopshere/) I am looking at [tangled](https://tangled.org). It stores my data in my PDS.
The workflows ("pipelines") can be run on a [Spindle](https://tangled.org/blog/ci/) that I can self-host.

Exciting times ahead.