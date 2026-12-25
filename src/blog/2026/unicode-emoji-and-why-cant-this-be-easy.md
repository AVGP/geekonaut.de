---
title: Unicode, Emoji and why can't this be easy?
date: 2026-12-24
summary: >
  Emoji, Unicode, UTF8 - displaying text should be a solved problem in 2026. But, as it turns out, things aren't quite as straight-forward :(
  Join me on a "tour des catastrophes" where we explore the difference between character sets, character encodings, Unicode versions, modifiers and hairy heart emojis due to a color-identification technique from medieval times.
tags:
  - web
  - javascript
  - html
  - internet
  - unicode
  - weird stuff
---

Hello, grüezi, salut, ciao, bonjour, hola, olá, こんにちは, 你好, 안녕하세요, مرحبا !

Welcome to another episode of "Why can't this be easy?!".

When I wrote the [game without canvas](/blog/2026/tiny-browser-game-no-canvas/) yesterday and opened it on a VM that ran Windows 10 (yeah, I know, ugh.) I was reminded that encoding text characters is a confusing, difficult sport and leads to all sorts of weird situations.

## TL;DR

- In short, emoji and Unicode offer many fantastic ways of things going wrong.
- Misnaming "UTF-8" a "charset" in the HTML meta tag and HTTP headers isn't helping
- Font rendering for Emoji can lead to [hairy hearts](https://en.wikipedia.org/wiki/Hearts_in_Unicode#Hairy_heart), if you consider medieval heraldic hatching.
- Browsers also guess the encoding, if you don't prevent that.

## Blast from the past

One of the first experiences with this was when I dealt with a web app that had to handle German text coming from user input.
Back then things would default to an encoding called "Windows-1252" (a superset of ISO-8859-1) and the greeting would look like this:

![Oops, what is that garbage?](/assets/images/post-images/encoding-woes-windows-1252.png)

Awww fudge cakes. Why the heck would things look like that? And what is "Ã¼" even supposed to be?!
I mean, if it can render these weirdo characters, an "ü" shouldn't be too hard. Come on!

## Our lord and savior Unicode

So, no problemo. We'll slap this onto our HTML and be done:

```html
<meta charset="utf-8">
```

Ah yes, [UTF-8](https://en.wikipedia.org/wiki/UTF-8). It stands for "Unicode Transformation Format – 8-bit".
It was designed by [Ken Thompson](https://en.wikipedia.org/wiki/Ken_Thompson) and [Rob Pike](https://en.wikipedia.org/wiki/Rob_Pike) in 1993 and became an ISO standard with the designation "UTF-8" in 1996.

30 years later, here I am, whining about text encoding.

## Why is this _still_ hard?

So, UTF-8 is great, but not infallible. Let's look at our game - it only has two emojis: 🏃‍➡️ (person running right) and 🌵 (cactus).

In the browsers on my laptop and phone, I saw this:

![The game with all its Emoji glory](/assets/images/post-images/tinygame-done.gif)

On another Android phone, running the same version as mine and in the same browser, my friend saw this:

![](/assets/images/post-images/encoding-woes-game-on-android.jpg)

These are UTF-8 characters, so why do they _sometimes_ look wrong? Well, because UTF-8 isn't a _character set_ itself. It's a ✨_character encoding_✨.

My first thought when I realised this was: _WHY THE FUnK ARE WE CALLING IT A CHARSET IN HTML THEN?_

If you think I should calm down, remember that I _generously_ and _calmly_ skipped venting about the 8 in "UTF-8" that _supposedly_ stands for "8 bit" when a character can be 8,16,24 or more bits long. Ya, sure, it's in 8 bit increments _but it still annoys me_.

⛈️🌧️🌤️🌞

Okay, now that I got _that_ out of my system, let's look at what this _character encoding_ instead of a _character set_ bullshit means.

## Character sets and UTF-8

UTF-8 only specifies _how characters are expressed in data_ and makes sure what bytes are allowed in what order to identify a character. But not all of the _possible values_ are already defined. UTF-8 fits a total of 1,114,112 possible characters. Each possible value that _could_ represent a character is called a `code point`. As of today, there are 312,455 assigned code points (310,341 if you don't count special non-character thingies).

So, UTF-8 only says how to _encode_ a code point, but doesn't specify the meaning of these code points itself.

## Unicode

That's what _character sets_ are for! The "U" in "UTF-8" is for Unicode. And that's a character set!
Unicode code points are usually written like this: `U+0041`. The `U+` is just there to tell you that this is a Unicode code point, you could also say "Unicode code point `0041`" instead. 

Note that the numbers are [hexadecimal](https://en.wikipedia.org/wiki/Hexadecimal) because two digits fit exactly into a single byte and this allows us to tell how many bytes a code point needs. You could leave out leading zeroes, so `U+0041` is technically the same as `U+41`, but the Unicode standard doesn't allow it. HTML and CSS are fine with it, tho.

Anyway. Not all Unicode is equal, as it turns out. The old [ASCII](https://en.wikipedia.org/wiki/ASCII) character set is a part of Unicode.
So as long as you don't use "special" characters (from an American standpoint, I guess. You know, those using English (_simplified_)) your "Unicode" pretty much always works fine.

But Unicode has versions! Unicode 1.0 contained a bunch of languages, like Arabic, Bengali, Cyrillic, Greek among many others. It also has some symbols, like ™, ↯, or ☻. [Here's the full chart](https://www.unicode.org/versions/Unicode1.0.0/CodeCharts1.pdf).

Today, we're in Version 18! With every version, new characters have been added, reducing the number of "unknown" code points.
My friend [Yiying Lu designed and introduced the dumpling emoji 🥟](https://www.ted.com/talks/yiying_lu_twitter_fail_whale_dumpling_emoji_and_the_meaning_of_life_jan_2019) in Unicode 10, for example.

## Emoji

So, yes, Unicode also encodes Emoji! Like our player 🏃‍➡️, aka "Person Running Facing Right".
It was added in Unicode 15.1 in September 2023. And it's a wild one!

Some emoji, like the UFO (🛸 aka "Flying Saucer"), added in Unicode 10.0 (2017), just have a normal code point.
For 🛸 it's `U+1F6F8`. That code point directly maps to 🛸 and that's it.

> Random side note here: Technically the 🏃‍➡️ was added to _Emoji 15.1_ which somehow is part of Unicode 15.1?
> So I assumed, that a Unicode version can have a matching _Emoji_ version, fine.
>
> But of course, why would it be so simple? 🛸 was added in Unicode 10.0, so it was added in Emoji 10.0, right?
> Wrong! It's part of Emoji 5.0. I can't properly express how annoyed I am about all this.
>
> Anyway, back to the article.

With 🏃‍➡️ it's more complicated: It's a _combination_ of Unicode code points!

- `U+1F3C3` (Runner 🏃) — Unicode 6.0 (2010)
- `U+200D` (Zero Width Joiner) — Unicode 1.1 (1993)
- `U+27A1` (Rightwards Black Arrow ➡) — Unicode 1.1 (1993)
- `U+FE0F` (Variation Selector-16, forcing emoji rendering) — Unicode 3.2 (2002)

Okay. This _does_ make sense, because you can get a "Woman Running Facing Right". We need "Runner", but we could just add "female" or something to it, right? No, wrong. This is how you make "Woman Running Facing Right":


-	`U+1F3C3`	🏃 Person Running	Base character
-	`U+200D`	(Invisible)	Zero Width Joiner (links runner + gender)
-	`U+2640`	♀ Female Sign	Specifies woman
-	`U+FE0F`	(Invisible)	Variation Selector-16 (forces emoji style)
-	`U+200D`	(Invisible)	Zero Width Joiner (links woman + direction)
-	`U+27A1`	➡ Rightwards Black Arrow	Specifies right-facing direction
-	`U+FE0F`	(Invisible)	Variation Selector-16 (forces emoji style)

This does look odd at first, but it all makes sense(ish). I can see why you'd want that and the really cool thing is that systems without support for Unicode 15.1 or newer still display something that does make sense, like 🏃‍♀️➡️ or on even older systems like 🏃♀️➡️.

This also works for the skin tone modifiers. It's pretty damn cool, once you understand it and see its benefits.

## Fonts

Which brings us to a new problem. To render Unicode, you have to have a font that supports it.
If you set up a minimal system and skip installing fonts that support Emoji, you'll get weird stuff instead of the emoji.

Some characters are pretty new, like the "Person Running Facing Right" thing that didn't exist as a single character before 2023.
So if you encounter an older device that renders _some_ emoji nicely but doesn't render others - you now know why: Their fonts are too old.
That was why the Windows 10 VM displayed it weirdly.

Some fonts generally have limited character support. For example [Minlo](https://github.com/joelesko/minlo-font) - a very small, minimalistic font, excludes almost everything that isn't ASCII (with some exceptions) to keep it as small as reasonably possible.

Here's is a shortened version of the intro sentence rendering with Minlo:

![Some of these characters are not like the others..](/assets/images/post-images/encoding-woes-fallback-font.png)

Notice something? The non-ASCII characters look _weird_. That's because they are rendered in a fallback font.

Another quirk is that different systems use different fonts for emojis. [Here's Emojipedia for the Person Running Facing Right](https://emojipedia.org/person_running_facing_right#designs) across different Emoji fonts.

Oh and while we're at it - here are two smileys from the 1996 Unicode 1.0 character set: ☺ vs. ☺️. This one is called "White Smiley Face" in Unicode.
They are technically the same Unicode code point (U+263A), but the second one has a modifier that forces Emoji (U+FE0F) as well.

But some systems and fonts might show the graphical emoji either way instead of the text symbol. 

And you know what? There's an old IBM PC encoding, called `CP137` that had the same smiley face at 0x1, which in ASCII is a special control character.
But because ✨reasons✨ Windows still supports it, so `Alt+1` still creates this smiley face character on Windows. It _produces_ the same Unicde code point, however. ARGH. And don't get me started on ☻ which also has this CP137 weirdness but always renders like this in Unicode. (_sighs heavily_)

And then there are more funky things, like the [Hairy Heart Unicode issue with Android 4.4](https://en.wikipedia.org/wiki/Hearts_in_Unicode#Hairy_heart), caused by something from medieval times. You're welcome.

## Browsers and character encoding

And as if UTF-8, Unicode versions and fonts weren't enough to be annoyed about, we still have one more thing that can (and will) go wrong.
When we're sending data to the browser, we have a few ways of telling the browser what encoding to expect:

- The server can specify it as part of the `Content-Type` header: `text/html; charset=utf-8`
- The HTML can specify it with `<meta charset="utf-8">` or `<meta http-equiv="Content-Type" content="text/html; charset=utf-8">`
- A [BOM](https://www.w3.org/International/questions/qa-byte-order-mark.en.html) (byte-order mark) in the first three bytes of the file: `0xEFBBBF`

After these things fail, it's basically guessing and eventually falling back to a _default encoding_ if the guessing doesn't find anything.

It's 2026, surely the _default is UTF-8_, right?

<p style="text-align: center">🏡🏖️🏝️</p>

Okay, after these nice, relaxing Emojis, here's the answer: **It isn't UTF-8**.
It's 🥁 _Windows-1252_.

Yeah, I know.

It does make _some sense_ tho. 

If you care _a little bit_ you will set the `charset` (which actually means _encoding_) to "utf-8" yourself and avoid all these problems very easily. 

If you don't do that, the browser tries its best to find clues why it might be okay to use UTF-8 anyway. And then it has to make a _wild guess_ while trying to be as compatible as possible. And back in the beginning of the web browser era, assuming `Windows-1252` was a somewhat sensible assumption. There _may still be_ websites that _rely_ on this to be the default. Fine.

## What to take away?

Always, _always_ **always** specify your enco... "charset". Set it to UTF-8 and you're _mostly_ fine.
But be prepared for some device to still render things like Emoji _differently_ than you expect.

For [the game](/blog/2026/tiny-browser-game-no-canvas/) from yesterday's post the problem was that I used a data URL (I'll explain that in another post) without setting the "charset" explicitly to UTF-8. I also used a relatively "modern" Emoji for the player. I could use an older thing, like ☃️ (introduced in Unicode 1.1) or 🚀 (introduced in Unicode 6.0), so it's more likely to be available on people's devices. Or just use a tiny SVG file instead altogether.

So, please, emoji responsibly. 🔥👀🗿🫰
