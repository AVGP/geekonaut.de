---
title: Google Location History to BeaconBits beacons
date: 2026-12-31
summary: > 
  Using Swarm was fun: You'd meet folks you didn't know where in the same area, you discovered new places and saw what others were up to.
  But I don't like closed walled gardens anymore, so I wanted something like that on the ATmosphere. Beaconbits is just that!
  I used my Google Location Timeline, processed it to preserve some privacy and then imported my location history into my PDS as Beacons!
tags:
  - location
  - geodata
  - atproto
  - atmosphere
---

## TL;DR

I really liked using Swarm back in the day - it was great to meet new people and find nice locations near you that you'd otherwise miss.
As I don't want to load my data into closed silos anymore, I started using [beaconbits](https://beaconbits.app) that is roughly the same, but on the ATmosphere.

To fill in my past locations, I used my Android Location Timeline and a python script to anonymize, clean up and upload my data as Beacons in my PDS.

## Blast from the past: Foursquare aka Swarm

Over a decade ago, I started using Foursquare (which eventually became Swarm) to occasionally _check in_ at shops, airports, conferences, etc.
It was a fun little game to become "Mayor" at places you frequented often and to meet people who also did.
A few times I met up with people because we found out we were in the same spot thanks to Swarm!

I've stopped around 2020 (for somewhat obvious reasons, as you don't really check-in when you don't visit places, do you?) but I do kind of miss it sometimes. But with the state of the world, I don't wanna reinstall the app and continue to feed into a closed silo. Especially as Swarm isn't exactly easy to export data from, either. Fuck that behaviour.

## Beaconbits - Similar, but on the Atmosphere!

So I was happy to find [beaconbits](https://beaconbits.app) - it even has a Swarm import!
The challenge with that, however, is that it's extremely slow. 🫠

Anyway, it's nice - it stores beacons ("check-ins") in your ATproto repository on your PDS.
It has some achievements and you get a fun little "Wrapped" at the end of the year.

![187 beacons, 63 places, 20 countries in 2026](/assets/images/post-images/beacon-wrap-2026.png)

## Google Location History

If you use an Android device and have the Location History enabled, you probably have a very interesting, insightful dataset of your location history available. And it's conveniently downloadable, too.

![You can export your Timeline as JSON straight from your Android phone](/assets/images/post-images/timeline-settings.jpg)

To get your Location History, you can go to `Settings > Location > Location Services > Timeline > Choose account > Export Timeline Data`.
This will create a JSON file with all your location history on your phone. My JSON file was ~90MB for ~16 years of data.

## Cleaning up and privacy considerations

Of course, casually uploading your entire location data to the internet is not the best idea, so we'll clean it up first.

- We can combine any entries that are too short. Let's say a "visit" is anything that lasts at least an hour
- We can cluster visits into buckets of a certain radius, let's say 25km. Then we pin them to the center of that cluster and use the location name for that center as our place information to create a beacon for
- We could go further, but as I'm not super protective over my rough location anyway, I'm not doing that here

In my case this took 74,740 segments ➡️ 12,445 visits ➡️ 1,747 continuous visits (removing multiple "visits" that were consecutively at the same place).

One thing that was a bit odd: Because each 25 km bucket snaps to a single OSM municipality at zoom=10, a few metro areas resolved to nearby suburbs or German administrative labels (e.g., Dietikon, Zurich, Switzerland for the Zurich area, or VVG der Gemeinde Gottmadingen). I couldn't be arsed to fix that, I'm fine if my beacons are in Dietikon instead of Zurich.

## Importing location history into Beaconbits

Then, we'd need to authenticate with our PDS and create the records for our beacons. They have this format:

```json
{
  "$type": "app.beaconbits.beacon",
  "addressDetails": {
    "$type": "community.lexicon.location.address",
    "country": "CH",
    "locality": "Dietikon",
    "region": "Zurich"
  },
  "createdAt": "2026-12-31T12:02:32.000Z",
  "location": {
    "$type": "community.lexicon.location.geo",
    "latitude": "47.4051",
    "longitude": "8.4031"
  },
  "venueAddress": "Dietikon, Zurich, Switzerland",
  "venueCategory": "city",
  "venueName": "Dietikon",
  "venueUri": "osm://relation/1682103",
  "visibility": "public"
}
```

Nothing too fancy. Basically coordinates with fluff.
Last but not least I've used [a python script](https://gist.github.com/AVGP/27da57cb3b4840f5cc57e1f3ee2ff03c) I had Antigravity put together for me to do all these steps and create beacons from my location history.

You'll need your Atmosphere handle, an app password and your JSON file from your Android device.

```shell
$env:BSKY_HANDLE = "your-handle.bsky.social"
$env:BSKY_APP_PASSWORD = "xxxx-xxxx-xxxx-xxxx"
python beacon_importer.py upload
```

You might run into rate limiting from your PDS, so this can take a while. I ran it with `--stop-on-ratelimit` instead of it trying to wait for the limit to reset.
