---
title: About me
description: Tim Caswell on making things, from open source tools and family games to satellite software, with conference talks and demos.
---

I’m Tim Caswell. I’m a maker.

I’ve worked as a graphic designer and in construction. My favorite jobs on a house were framing, running new electrical circuits and painting. I still like working with my hands. I’ve [powered my workstation with solar panels](/solar-powered-workstation/) and designed board games and card games to play around a table.

So why do I make software for a living? Of all the ways I like to make things, software is the most accessible to me. It also pays well, and I’ve got a large family to feed.

<h2 id="dotjs">The time my nine-year-old did the demo</h2>

In 2015 the organizers of dotJS invited me to speak in Paris. They knew I had a habit of coming up with interesting projects and left the topic up to me. I decided to see if I could teach my nine-year-old son to program robots from a web browser.

So I invented a programming language. Then, of course, he needed somewhere to write it.

I built an IDE that ran in the browser, designed a bytecode and wrote a compiler to turn his programs into that bytecode. I wrote a little interpreter that ran on each robot and set up the cloud infrastructure to send programs from the browser to the robots over Wi-Fi.

All that for one talk.

I taught my son to use the language. Then we went to Paris, where he stood up in front of 1,000 developers and live-coded the robots.

[Watch us at dotJS 2015 · Teaching Kids Programming Using Web Browsers and Real Robots](https://www.youtube.com/watch?v=e6BEMQNyiRY)

## Work and open source

I’m currently self-employed.

<div class="history">

**2009–2012** · I wrote Ruby software at Equity Metrix, worked on early Node.js tools at Sencha, then built software for webOS at Palm and HP. At Cloud9 I worked on getting a Linux terminal to feel responsive in a browser.

Around that time I wrote [nvm](https://github.com/nvm-sh/nvm) to switch between versions of Node.js and worked on [Connect](https://github.com/senchalabs/connect), including middleware to help mobile apps work offline. I also started [Luvit](https://luvit.io/) to try Node’s approach to asynchronous programming in Lua.

**2013–2017** · I wanted to edit files in a browser even when I was offline. I wrote [JS-Git](https://github.com/creationix/js-git) and built an editor called [Tedit](https://github.com/creationix/tedit) on top of it. In 2014 I joined Rackspace, where I got to work on a monitoring system that used Node.js on the server and Luvit in the agent.

**2017–2021** · At Daplie I worked on a home cloud computer, from the firmware up to the web interface. At Kubos I designed network protocols for small satellites. At Magic Leap I connected JavaScript to C++ for MagicScript, then wrote C for the microcontrollers in augmented reality displays.

**2021** · I joined Vercel to work on the infrastructure that serves sites around the world. I built and ran services in Lua and Go.

</div>

## Making my own tools

I get as much enjoyment out of building the tools as I do out of making things with them. Sometimes that means designing a [programming language](https://encantis.revision.site/learn/). Sometimes I just want to see how a change to a game feels on my phone while I’m sitting on the couch.

That’s where [Revision Studio](https://revision.studio/) comes in. It’s my workshop for personal software and one of the tools I’ve built along the way. I used it to make this site, too.

<h2 id="nodeconf">From NodeCamp to the campfire</h2>

Back in 2010, I helped organize the original NodeCamp with Joyent and HP. A few years later I went to NodeConf at Walker Creek Ranch in California. That one really was camp, right down to the campfire.

In between, we had a theater. On July 3, 2012, I stood on stage at the Imago Theatre in Portland, Oregon, to explain what happened when we tried swapping out the JavaScript engine in Node.js for LuaJIT.

<figure class="nodeconf">
<div>
<img src="/content/images/2012/nodeconf-gasienica.jpg" width="681" height="1023" alt="Tim Caswell at the lectern with his laptop on the red stage at NodeConf">
<img src="/content/images/2012/nodeconf-shaw.jpg" width="612" height="612" alt="The audience watching Tim present the Lessons Learned slide from his Luvit talk">
</div>
<figcaption>NodeConf 2012 · Portland, Oregon<br>
<a href="https://www.flickr.com/photos/gasi/7534019004/">NodeConf 2012: Tim Caswell (@creationix)</a> by Daniel Gasienica and <a href="https://www.flickr.com/photos/dshaw/7495680166/">Luvit Lessons Learned with @creationix</a> by Dan Shaw. Both photos licensed under <a href="https://creativecommons.org/licenses/by-nc-nd/2.0/">CC BY-NC-ND 2.0</a>.</figcaption>
</figure>

I called the talk [Porting Node: The Journey from Lake JavaScript to the Strait of Lua](https://github.com/creationix/nodeconf2012/blob/master/nodeconf2012.pdf). You can still compare the same little TCP server in [JavaScript](https://github.com/creationix/nodeconf2012/blob/master/tcp.js) and [Lua](https://github.com/creationix/nodeconf2012/blob/master/tcp.lua).

That September I took the talk to [HuJS in Shanghai](https://github.com/jsconfcn/hujsconf/blob/master/schedule.js#L48-L62). In November I brought the slides to the Lua Workshop in Reston, Virginia, for [Building a Lua Based Platform (Luvit)](https://www.youtube.com/watch?v=W-UzlQrkbhA). Four years later I got to tell the story in Rio de Janeiro at LuaConf in [Bridging the Gap, Going from Node.js to Lua](https://www.youtube.com/watch?v=YNqrNmzzSZU).

## More recorded talks

- [10 Weird Applications of Public Key Cryptography](https://www.youtube.com/watch?v=9EH3HQwnOHc) · UtahJS 2017
- [Rendering browser apps directly from Git with service workers and JS-Git](https://www.youtube.com/watch?v=X7AmdsXpUMI) · UtahJS 2016. This is the one where I played the ukulele.
- [Node powered desktop apps](https://www.youtube.com/watch?v=6XqD8h_C3ZQ) · JSConf
- [Node.js frameworks, callbacks and streams](https://www.youtube.com/watch?v=fa55B9D3c0A) · Julien Genestoux’s channel
- [Techniques and Tools for Taming Tangled Twisted Trains of Thought](https://www.youtube.com/watch?v=yhCA14HB4Tk) · JSConf EU 2010
- Node.js and Connect · SWDC 2010 · [Part 1](https://www.youtube.com/watch?v=WJN9NNbY6uo) · [Part 2](https://www.youtube.com/watch?v=lEJEGZ48J8Y) · [Part 3](https://www.youtube.com/watch?v=ZaigsFjkmUk) · [Part 4](https://www.youtube.com/watch?v=TSw0_bpd13k) · [Part 5](https://www.youtube.com/watch?v=arCLX7mBOnU)

I also recorded a couple of demos so you can see [Tedit](https://vimeo.com/97465914) and [hardware control with Luvit](https://vimeo.com/123232636) in action.

## Interviews

On [My JavaScript Story](https://topenddevs.com/podcasts/my-javascript-story/mjs-047-tim-caswell) (2018), I talked about finding a Commodore 64 as a kid, writing games in QBasic and eventually building tools for other programmers.

For a closer look at how Git works in a browser, I joined the [JavaScript Jabber panel](https://topenddevs.com/podcasts/javascript-jabber/101-jsj-js-git-with-tim-caswell) (2014) to talk about JS-Git.

- [Velocity 2011 interview](https://www.youtube.com/watch?v=HGJw3n59VVA) · O’Reilly
- [Texas JavaScript 2010 interview](https://www.youtube.com/watch?v=7iA0swtLgBg) · Springnet

## Where the name comes from

I put **creation** and **-ix** together to make [creationix](https://github.com/creationix). The first part is what I love to do. The ending is a nod to technology, especially open source software.

In 2016, when I [wrote about moving to the country](/moving-from-the-city-to-the-country/), I called myself a “software developer by trade, creator by nature.” That still fits.

[Explore my projects](/projects/) or [browse my writing](/writing/).
