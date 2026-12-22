<div align="center">

# Primordial

**Choose a strategy for a virus. Then survive 4 billion years of evolution.**

A free 3D browser game based on published phage experiments. Written for ages 9 and up.

[![Play in your browser](https://img.shields.io/badge/Play_now-in_your_browser-1f8f74?style=for-the-badge)](https://kroy3.github.io/primordial-app/)

[![Tests](https://github.com/kroy3/primordial-app/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/kroy3/primordial-app/actions/workflows/pages.yml)
[![Code: MIT](https://img.shields.io/badge/code-MIT-blue)](LICENSE)
[![Text and pictures: CC BY 4.0](https://img.shields.io/badge/text_and_pictures-CC_BY_4.0-blue)](LICENSE-CONTENT)
[![Contributions welcome](https://img.shields.io/badge/contributions-welcome-1f8f74)](CONTRIBUTING.md)

<a href="https://kroy3.github.io/primordial-app/"><img src="docs/media/gameplay.webp" width="860" alt="Gameplay: the title screen, a labelled close-up of phages landing on a bacterium, a choice between two strategies, the result, and a family of cells spreading a new gene"></a>

</div>

## What you do

Phages are viruses that infect bacteria, and they evolve fast enough to watch. In each of eight eras you:

1. **Pick a strategy** for a phage. The right answer depends on the conditions, so you can't memorize it.
2. **See the result**, with the published study behind it.
3. **Use what you learned** to guide a family of cells from the first ocean to antibiotics today. You choose to grow, share genes, mutate or shelter. You never choose the mutations.

## What makes it different

- **It shows its sources and its mistakes.** The field guide lists the studies and what the game simplifies. Every illustration tells you what it gets wrong.
- **The odds on the buttons are the real odds.** Automated players test the balance of every era.
- **The research agent isn't an AI.** Dr. Phage-Bot is a short, readable list of rules that asks questions instead of giving answers.
- **The music is code.** Each era has its own synth score, played live. There are no audio files.
- **It's private and works offline.** No accounts, ads, tracking or outside requests.

## Run it in 10 seconds

There is nothing to install and no build step. You need Python 3, or any static file server.

```bash
git clone https://github.com/kroy3/primordial-app.git
cd primordial-app
python3 -m http.server 8000 -d Primordial/Web
```

Open <http://localhost:8000>. To run the tests, use `npm test` (Node 22, no packages needed).

## Contribute

You don't have to write code. These all help:

| If you are | You could |
|---|---|
| a **player** | [report what confused you](https://github.com/kroy3/primordial-app/issues/new?template=bug.yml), especially on Safari or a phone |
| a **biologist** | [correct the science](https://github.com/kroy3/primordial-app/issues/new?template=science.yml). Most phage studies were checked by abstract only |
| a **teacher** | [tell us what your class needs](https://github.com/kroy3/primordial-app/issues/new?template=idea.yml) |
| a **writer** | make the text clearer in [`content.js`](Primordial/Web/js/content.js) |
| an **artist** | replace a picture that has a known mistake |
| a **developer** | pick a [good first issue](https://github.com/kroy3/primordial-app/contribute) |

[CONTRIBUTING.md](CONTRIBUTING.md) explains how to make a first change, with recipes for the common ones.

## How it works

It's plain JavaScript with one bundled library, three.js. The rules don't touch the screen, so they can be tested without a browser.

```mermaid
flowchart LR
  engine["engine.js: rules and odds"] --> ui["ui.js: screens and game flow"]
  agent["agent.js: Dr. Phage-Bot and ranks"] --> ui
  content["content.js: all the story text"] --> ui
  ui --> world["world.js: 3D scenes"]
  ui --> audio["audio.js: synth music"]
  engine --> tests["tests: automated players"]
  agent --> tests
```

<details>
<summary><b>The eight eras, their dilemmas and rewards</b> (spoilers)</summary>

| Simulation | Phage era: dilemma | Classic experiment (second visit) | Advantage if supported | Rank for solving this many eras |
|---|---|---|---|---|
| The Soup | Ancestral Phage: grip or burst | mutation comes before the test | Grow finds genes 1.4x as often | 1: Early Researcher I |
| The Great Swap | Receptor Adaptation: diversify or switch | phages swap genes in one host | Share 1.2x | 2: Early Researcher II |
| Nitrogen Famine | Lysogenic Symbiosis: lytic or lysogenic | a new way in takes several steps | one founder has the half gene | 3: Early Researcher III |
| The Oxygen Crisis | CRISPR Arms Race: anti-CRISPR or speed | burst or hide | waves 20% weaker, except the last | 4: Junior Researcher |
| The Merger | Transduction & HGT: gene transfer or lysis | a prophage changes its host | Share 1.2x | |
| Stronger Together | Multi-Host Expansion: generalist or specialist | phages beat CRISPR in numbers | room for 10 more, Grow finds genes 1.5x as often | 6: Senior Researcher I |
| Onto Land | Synthetic Co-Evolution: depolymerase or cocktail | phages carry useful genes | one founder has the handshake gene | 7: Senior Researcher II |
| The Antibiotic | Primordial Apex: is there a final winner? | escaping the phage costs drug resistance | Share 1.25x | 8: Primordial Distinguished Scientist, plus 6 supported hypotheses and one 3-star era |

An era counts as solved when it is won and its discovery is logged. Ranks are never taken away. The daily challenge has no experiments, so it is the same for everyone.

</details>

The same files also ship as an iPhone and iPad app. See [docs/ios-release.md](docs/ios-release.md).

## Credits and license

Code is under the [MIT license](LICENSE). Game text and pictures are under [CC BY 4.0](LICENSE-CONTENT). three.js and the fonts keep their own licenses. The science draws on Marco Fondi's *Bioinformatics of Genome Evolution* (2011) and the studies listed in the field guide. The pictures were made with an AI image generator. Details are in [CREDITS.md](CREDITS.md).
