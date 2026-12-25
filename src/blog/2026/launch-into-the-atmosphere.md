---
title: Launch into the ATmosphere
date: 2026-12-02
summary: >
  The ATmosphere is a web ecosystem where you control your data and identity on the web.
  Instead of keeping parts of your data strewn across different services and apps, each with their own account, you keep them in a central place you control. This post goes into the magic of Bluesky, the ATmosphere, the underlying AT Protocol and how apps work together on existing data.
tags:
  - decentralised
  - web
  - ecosystem
  - atproto
  - atmosphere
---

## TL;DR

- In AT Protocol (and the "ATmosphere" ecosystem based on it) your _account and data_ are separate from the applications you use.
- Your account is on a server (Personal Data Server, PDS) of your choosing, which can be _anywhere on the internet_.
- You allow applications access to your PDS, so they can read and write data into it.
- Many apps work together by sharing the data format and location in your PDS, so you can move between apps easily.
- If you have a [Bluesky](https://bluesky.social) account, you _already have an ATmosphere account_!
- Bluesky is just a small part of the ecosystem, [go explore](https://atstore.fyi)!

## Liftoff now, read later

This is a quickstart. If you want to kick off immediately without further reading, just sign up to [Bluesky](https://bsky.social) and start exploring what's in the [ATstore](https://atstore.fyi/).

![With myatproto.cool you can score your ATmosphere account across the ecosystem in terms of activity and exploration](/assets/images/post-images/atproto-intro/my-atproto-score.jpg)

## Today, we store our data in many places
Today, when you start using a new service (or app), you make an account on their server. Maybe you use an existing account somewhere else to do the identity part - you can sign up to use Spotify with your Facebook account for example. But your Spotify data will still sit on Spotify’s server and your Facebook data still sits on Facebook’s server. 

![You have many accounts and each has some of your data inside](/assets/images/post-images/atproto-intro/the-web-in-silos.png)

## We are locked in
When you use Twitter, you can download your data. They let you export that. 

But then where do you move with it? You and your followers would have to find a new service and _all of you_ have to move to the same new service so you can continue to follow and like a repost each other's posts. 

And what happens if you move your identity away from, say, Google. You need to fix all your accounts that used Google to identify you and log you in. 

## In the ATmosphere, your data stays with you 
In AT Protocol there are two separate things: 

- Your data lives in a Personal Data Server (PDS). 
- Applications identify you and access your data on your PDS. 

![You control your PDS and apps use the data in your PDS](/assets/images/post-images/atproto-intro/the-atmosphere.png)

Some services are applications _and also_ provide a PDS you can use. Once you have an account (called a “repository”) on a PDS, you can use the whole AT Protocol ecosystem (called the ATmosphere). 

## Changing apps whenever you want
In the ATmosphere, apps try to work together. This works through the way data is stored in your PDS. The schema, referred to as [lexicon](https://atproto.com/guides/glossary#lexicon), can be used by more than a single app.

![My account holds data from a variety of apps](/assets/images/post-images/atproto-intro/my-atmosphere-apps.jpg)

For example, [pckt](https://pckt.blog), [Leaflet](https://leaflet.pub) and [Offprint](https://offprint.app) use the schema for [standard.site](https://standard.site/), so if you create an article in one of them, you can switch between these apps without losing your data.

## How to start using the ATmosphere
If you have a Bluesky account, you already have an ATmosphere account! In this case, Bluesky is currently running your PDS.
So right now, Bluesky is a social network app _and_ the place where you store your data.

You can move it elsewhere whenever you like and nothing (except where the data is stored) will change. Maybe you wanna move your data to [Eurosky](https://eurosky.social) (they have a [tool to move over to them](https://move.eurosky.tech/)) or elsewhere, like [selfhosted.social](https://selfhosted.social/)? Or you can [run your own PDS](https://atproto.com/guides/self-hosting) - that's an option, too! 

Tools like [PDSmoover](https://pdsmoover.com/moover) make it quick and easy to move your data wherever you want.

Once you have an ATmosphere account, you can explore more apps! Here are a few popular ones besides [Bluesky](https://bsky.social):

- [Grain](https://grain.social) for photo posting
- [Colibri](https://colibri.social) like Discord
- [pckt](https://pckt.blog) for blogging
- [wisp](https://wisp.place/) for hosting a website in the ATmosphere
- [Plyr](https://plyr.fm/) is a social music listening and publishing app like Soundcloud
- [Teal](https://teal.fm) for sharing your music listening history
- [Beacon Bits](https://www.beaconbits.app/map) like Swarm for checking in and seeing where your friends have checked in
- [Sifa](https://sifa.id) like LinkedIn but without the soul-sucking
- [AetherOS](https://www.aetheros.computer/) a browser-based desktop in the ATmosphere
- [rpg.actor](https://rpg.actor) for creating your own avatar to play games on the ATmosphere (like Streetfighter)
- [Frontpage](https://frontpage.fyi) for a HN-like list of links
- [stream.place](https://stream.place) for livestreaming
- [croft.click](https://croft.click/) a bunch of tools to move data from other platforms into your PDS (Instagram, Spotify, etc.)
- [gifdex](https://gifdex.net/) a gif share and search platform, like Giphy
- [myatproto](https://myatproto.cool) to score an ATmosphere account and get ideas on how to engage more with the ecosystem
- [atpotato](https://atpota.to) where you can plant flowers and tend to a small garden
- [Stumble](https://stumble.at/) shows you a random app from the ATstore
- [ATmochi](https://atmochi.pet/) is your tamagotchi in the ATmosphere
- [PopBubbles](https://popbubbles.lol) lets you pop virtual bubble wrap

These are just some apps to try and more keep coming daily :)
If you want to get nerdy, you can dig into the data in your PDS with tools like [ATProto Browser](https://www.atproto-browser.dev).

![How some of my PDS data looks like in ATProto Browser](/assets/images/post-images/atproto-intro/my-pds-data.jpg)

You can also [set up your domain to become your ATproto handle](https://atproto.com/specs/handle), btw.

Now go, explore!