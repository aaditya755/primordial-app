// ===================== WORDS =====================
// All story and field-guide text. [name] in a string becomes that gene or icon.
const ERA_ICON = {
  soup: 'food',
  swap: 'flame',
  nitro: 'n2',
  oxygen: 'oxy',
  merger: 'pump',
  together: 'glue',
  land: 'sun',
  today: 'pill',
};
const ERA_SHORT = {
  soup: '4 BYA',
  swap: '3.8 BYA',
  nitro: '3 BYA',
  oxygen: '2.4 BYA',
  merger: '1.8 BYA',
  together: '800 MYA',
  land: '500 MYA',
  today: 'TODAY',
};
const STORY = {
  soup: {
    intro: `Your cells float in a warm young ocean, eating <b>food molecules</b>. Every meal shrinks the supply, and <b>soon it will be gone.</b> You can't steer evolution. Your moves only change the <b>odds</b>.`,
    goal: 'Get the [tool] food-maker gene before the food runs out',
    hint: 'Only copying mistakes can make a brand-new gene. More cells copying means more chances.',
    win: 'Your cells can make their own food!',
    fact: 'New genes are often born when a cell copies a gene <b>twice</b> by mistake, and the spare copy slowly changes. Scientists think the first food-making pathways grew this way, one step at a time.',
    lose: 'Too few cells could make their own food when the ocean ran empty.',
    tip: 'Grow once or twice, then Mutate until one healthy cell has [tool]. After that, only Grow.',
    death: 'starved. Cells without [tool] have no food left',
    mark: 'Food left',
    more: 'Nobody has found the first cells. Chemistry shows that the building blocks of life can form without life, but how they became living cells is still an open question.',
  },
  swap: {
    intro: `The sea floor is heating up around the hot vents. Your <b>orange neighbors</b> already carry a [shield] heat-shield gene. Your cells don't, and a lucky mistake that makes one is <b>very rare</b>.`,
    goal: 'Get the [shield] heat-shield gene before the water boils',
    hint: 'Your neighbors have what you need. Sharing costs energy, and growing earns it.',
    win: 'Your lineage became LUCA!',
    fact: 'Microbes swap genes even without having offspring. This is <b>horizontal gene transfer</b>. Out of that gene-swapping crowd came <b>LUCA</b>, the Last Universal Common Ancestor. Every known living thing descends from it, including you.',
    lose: 'Too few cells had a heat shield when the water got too hot.',
    tip: 'Grow first so more cells can reach out, then Share more than once. After that, Grow spreads the gene.',
    death: 'were cooked. They had no [shield]',
    more: 'LUCA was not the first life, and it was not alone. It is just the one whose descendants are still here. A 2024 study estimated it lived about 4.2 billion years ago, earlier than this chapter shows.',
  },
  nitro: {
    intro: `Every living thing needs <b>nitrogen</b> to build its body, and the easy nitrogen in the water is running out. The air is full of it, but no cell can grab it. <b>No neighbor has this gene. It has never existed.</b>`,
    goal: 'Build the [nif] nitrogen gene in 2 steps: [half] then [nif]',
    hint: 'Nobody has this gene to share. It takes two lucky mistakes, one after the other.',
    win: 'Your cells can pull nitrogen from the air!',
    fact: 'The real nitrogen-grabbing genes, called <b>nif genes</b>, were probably built by copying older genes <b>again and again</b>, with each copy changing a little.',
    lose: 'Too few cells could grab nitrogen when the supply ran out.',
    tip: 'Get [half] early, then keep looking for the second step. Once one healthy cell has [nif], Grow, and Share if many cells are broken.',
    death: "couldn't build their bodies without [nif]",
    more: 'Only some bacteria and archaea can fix nitrogen. No plant or animal can do it alone. Beans and peas house bacteria in their roots to do it for them.',
  },
  oxygen: {
    intro: `Some microbes have learned to live on sunlight, and their waste is a new gas: <b>oxygen</b>. To your cells it is poison. It turns the iron in the sea to rust, and it comes in <b>three waves</b>.`,
    goal: 'Get the [oxy] oxygen-armor gene before the waves hit',
    hint: 'Oxygen waves come on turns 3, 5 and 7, and the last turn is deadly. Shelter helps on those turns.',
    win: 'Your cells can live with oxygen!',
    fact: 'About 2.4 billion years ago oxygen began to build up in the air. It is called the <b>Great Oxidation Event</b>. Oxygen damages cells, so life needed armor. Later, some cells learned to <b>use</b> oxygen to get far more energy from food.',
    lose: 'Too few cells had oxygen armor when the air changed for good.',
    tip: 'Neighbors carry [oxy]. Share between waves and Shelter during them.',
    death: 'were burned by oxygen. They had no [oxy]',
    more: 'Red bands of rusted iron in very old rocks record this change. We mine them for steel today. How many species died is unknown, because microbes leave few fossils.',
  },
  merger: {
    intro: `<b>Giant cells</b> have appeared, but they waste most of their food. Your small cells are good at burning food with oxygen. If some of them carry a [pump] power-sharing gene, they could <b>move in</b>, and both would win.`,
    goal: 'Grow the [pump] power-sharing gene, then move into the giants',
    hint: 'First Mutate or Grow to get [pump]. Then Share: more [pump] cells means a better chance to move in.',
    win: 'Two living things became one!',
    fact: 'This is <b>endosymbiosis</b>. A bacterium that moved into another cell became the <b>mitochondrion</b>, the power station in your own cells. Mitochondria still have their own small loop of DNA.',
    lose: 'Too few giants had a partner when the oxygen rose.',
    tip: 'Get several [pump] cells first. Sharing with only one or two rarely works.',
    death: 'choked on oxygen. They had no [pump] partner inside',
    more: 'Your lineage splits here. One branch now lives inside bigger cells, and the other stays free as bacteria. Researchers still argue about the date, and about what kind of cell the host was.',
  },
  together: {
    intro: `You follow the branch inside the big cells. Now there are <b>hunters</b> that swallow single cells whole. A clump of cells would be too big to eat, if only your cells could <b>hold on</b> after dividing.`,
    goal: 'Get the [glue] cell-glue gene so your cells stick together',
    hint: 'The hunter strikes almost every turn. Clumps protect the loners next to them, too.',
    win: 'Many cells, one body!',
    fact: 'Staying together after dividing is a first step to a body. In a 2019 lab experiment, single-celled algae kept with a predator <b>evolved into groups</b> in under a year.',
    lose: 'The hunters ate too many cells before enough could stick together.',
    tip: 'Grow once, then Mutate until one healthy cell has [glue]. Then Grow every turn.',
    death: 'were swallowed. They had no [glue] to hold on with',
    more: 'Bodies made of many cells evolved many separate times: in animals, plants, fungi, seaweeds and even some bacteria.',
  },
  land: {
    intro: `Now follow the <b>other branch</b>, the one that stayed small. It lives in the soil. Plants are climbing onto land, and the sun's <b>UV rays</b> burn them. Your bacteria carry a [pal] sun-shield gene. <b>The plants don't.</b>`,
    goal: 'Pass your [pal] sun-shield gene to the plants',
    hint: 'More bacteria means a better chance. A [sig] handshake gene makes a cell three times better at it.',
    win: 'Your gene now lives inside the plants!',
    fact: 'Land plants probably got a key gene, <b>PAL</b>, from soil microbes. It led to sunscreen pigments, flower colors and wood.',
    lose: 'The sun burned too many plants before your gene reached them.',
    tip: 'Grow the colony past 12 cells before you Share. One Mutate for [sig] can pay off.',
    death: 'burned in the sun. They had no [pal]',
    more: 'A 2009 study traced the plant PAL gene to an ancient transfer from bacteria or fungi. Plants also still team up with soil fungi, much like the handshake gene in this chapter.',
  },
  today: {
    intro: `This time you play <b>the germ</b>, to learn how resistance wins. Your lineage lives inside a sick person, and a doctor gives <b>antibiotics</b>: 3 doses. Some <b>orange neighbors</b> carry a [res] <b>resistance gene</b> on a tiny ring of DNA called a <b>plasmid</b>.`,
    goal: 'Survive all 3 antibiotic doses',
    hint: 'Doses arrive on turns 4, 6 and 9. The last one kills every cell without [res].',
    win: 'Resistance won',
    fact: 'Your forecast came true, and in real life <b>that is a big problem</b>. When resistance genes spread, antibiotics stop working. In 2019, resistant infections caused about 1.27 million deaths. <b>Only take antibiotics that are prescribed for you, and take them exactly as told.</b>',
    lose: "The antibiotic wiped out the germs. Good for the patient, but you still don't know how resistance wins.",
    tip: 'Get [res] from the neighbors before turn 4, then Grow. Shelter on dose turns if few cells have it.',
    death: 'were killed by the antibiotic. They had no [res]',
    more: 'Resistance genes are far older than medicine. Soil microbes have fought each other with natural antibiotics for a very long time.',
  },
};
// ---------- figures ----------
// Illustrations made with an AI image generator. spots: [x%, y%, name, text]. off: what the picture gets wrong,
// so that nobody learns a mistake from it.
const IMG = 'assets/images/';
const FIGS = {
  attach: {
    file: 'era1_2_attachment.jpg',
    name: 'Landing on a bacterium',
    alt: 'Several phages with six-sided heads and thin legs standing on a rod-shaped bacterium.',
    spots: [
      [
        35.9,
        22.2,
        'Capsid',
        "The head. A protein shell with the phage's DNA packed tightly inside.",
      ],
      [
        38.6,
        36.9,
        'Tail',
        "A tube with a sleeve around it. The sleeve squeezes together and drives the tube through the bacterium's skin.",
      ],
      [
        44,
        37.3,
        'Tail fibers',
        'They feel for the right protein on the surface. No match, no infection.',
      ],
      [
        39.8,
        44.7,
        'Baseplate',
        'The landing gear. It changes shape once the fibers have found a grip.',
      ],
      [
        50,
        49.8,
        'Outer membrane',
        'The skin of the bacterium, covered in proteins and sugars that a phage can grab.',
      ],
      [11.5, 72.9, 'Flagella', 'Spinning tails that the bacterium swims with.'],
    ],
    off: 'The phages are drawn about three times too big. A real T4 phage is roughly a tenth as long as the bacterium. At this scale there is no color either.',
  },
  receptor: {
    file: 'era2_receptor_mutation.jpg',
    name: 'Two kinds of door',
    alt: 'A bacterium with glowing orange and blue knobs on its surface, surrounded by phages.',
    spots: [
      [
        44.5,
        43.1,
        'Orange receptor',
        'One kind of door. A phage with matching tail fibers can hold on here.',
      ],
      [
        50.8,
        61.3,
        'Blue receptor',
        'A different protein, so a different door. The same fibers may not fit.',
      ],
      [
        11.6,
        29.8,
        'Tail fibers',
        'The key. Small mutations here change which door a phage can use.',
      ],
      [27, 40, 'Capsid', 'The shell with the DNA inside. It stays outside when the DNA goes in.'],
      [
        63,
        37,
        'Outer membrane',
        'If the bacterium stops making a receptor, phages that need it are locked out.',
      ],
    ],
    off: "Real receptors such as OmpC and OmpF are pores that lie almost flat in the membrane. They don't stick out like knobs, and a real cell has thousands of them.",
  },
  lysogeny: {
    file: 'era3_lysogeny.jpg',
    name: 'Moving into the chromosome',
    alt: "A phage on a cut-open bacterium. Its violet DNA is joined into the golden ring of the bacterium's own DNA.",
    spots: [
      [25.8, 16, 'Phage', 'It has just injected its DNA. The empty shell stays outside.'],
      [
        35,
        42.7,
        'Phage DNA',
        'On its way in. An enzyme called integrase will join it to the chromosome.',
      ],
      [
        46.5,
        43.6,
        'Prophage',
        'Phage DNA that is now part of the bacterium. It is copied at every division and can wake up later.',
      ],
      [52, 61.3, 'Host chromosome', "The bacterium's own DNA, closed into a ring."],
      [
        50,
        20.9,
        'Cell envelope',
        'Two membranes with a wall between them. Everything gets in or out through here.',
      ],
    ],
    off: 'This phage has legs like T4, a phage that never hides. Lambda, which does, looks different. And the violet part is far too long: a lambda prophage is about 1% of the chromosome.',
  },
  crispr: {
    file: 'era4_crispr_arms_race.jpg',
    name: 'Cutters and jammers',
    alt: 'A cut-open bacterium. Phages inject DNA while clumps of protein grab and cut it.',
    spots: [
      [59.5, 11.6, 'Phage injecting', 'The tail works like a syringe.'],
      [58, 34.7, 'Phage DNA', 'Once inside, it tries to take over the cell.'],
      [
        69.8,
        43.6,
        'CRISPR protein with a guide',
        'The orange strand is a copy of an old phage snippet. The protein compares it with any DNA it meets.',
      ],
      [72, 64.4, 'Match found', 'The snippet fits, so the protein cuts the phage DNA.'],
      [
        52.5,
        49.3,
        'Anti-CRISPR protein',
        "Read this clump as Acr, the phage's answer. It sticks to the cutters and jams them.",
      ],
      [14.5, 56.9, 'Receptor', 'Other phages are still looking for a way in.'],
    ],
    off: 'The arrows and the glow are there to explain, not to show what it looks like. Real anti-CRISPR proteins are much smaller than the cutters they jam, and the cell is packed far more tightly.',
  },
  transduction: {
    file: 'era5_transduction.jpg',
    name: 'A gene in the wrong parcel',
    alt: 'One bacterium breaks open and releases phages. Another receives DNA that crosses into its own.',
    spots: [
      [
        16.5,
        34.7,
        'New phages',
        'Assembled inside the first bacterium. Most hold phage DNA. A few hold a piece of the host by mistake.',
      ],
      [32.5, 37.3, 'The host breaks open', 'Phages and scraps of DNA spill out.'],
      [
        65.8,
        22.2,
        'Carrier phage',
        "Imagine this one was packed with bacterial DNA. It can still inject, but it can't make new phages.",
      ],
      [71.8, 50.7, 'Delivery', 'The DNA goes in like in any infection.'],
      [
        72.5,
        63.6,
        'Swap',
        'If the new piece is similar enough, the cell can build it into its own DNA.',
      ],
      [
        55.9,
        67.1,
        'Spot the mistake',
        "This looks like a mitochondrion. Bacteria don't have them! They <b>became</b> them, as you will see in The Merger.",
      ],
    ],
    off: 'The bacterium contains mitochondria, which only exist in complex cells like yours. Also, only a small share of phages carry host DNA.',
  },
  lysis: {
    file: 'era5_lysis_burst.jpg',
    name: 'The burst',
    alt: 'A bacterium torn open with dozens of glowing phages streaming out.',
    spots: [
      [
        45.5,
        26.7,
        'Torn cell wall',
        'Phage enzymes weaken the wall from inside. Then the pressure in the cell does the rest.',
      ],
      [
        40,
        56,
        'Inside the host',
        'A few minutes ago this was a living cell. Now it is a used-up phage factory.',
      ],
      [58, 21.3, 'New phages', 'Each one can infect a new host.'],
      [59.5, 37.3, 'Host DNA', 'Scraps like this sometimes end up in a phage by mistake.'],
      [
        14.5,
        11.6,
        'The next hosts',
        'When most of them are infected, a phage that bursts has nowhere left to go.',
      ],
    ],
    off: 'It is not an explosion with a flash. The cell swells and leaks open. And one T4 burst often releases 100 phages or more.',
  },
  chip: {
    file: 'era7_synthetic_microfluidics.jpg',
    name: 'Phages on a chip',
    alt: 'Two bright phages on a bacterium inside a clear channel, with glowing enzymes cutting the slime around it.',
    spots: [
      [37.5, 24.9, 'Engineered phage', 'Researchers added one extra gene to its DNA.'],
      [
        44.5,
        64.9,
        'Slime cutter',
        'The enzyme made from that gene. It chops up the slime that glues a biofilm together.',
      ],
      [67, 60.4, 'Slime coming apart', 'Once the slime is open, phages reach the cells below.'],
      [
        64.5,
        66.2,
        'Biofilm',
        'Sticky slime made by the bacteria. It keeps many drugs and phages out.',
      ],
      [21.8, 58.2, 'Hidden bacteria', 'They sit deeper in the slime, where little gets through.'],
      [
        91.5,
        20.4,
        'Channel',
        'Fluid flows through here, so researchers can watch the fight under a microscope.',
      ],
    ],
    off: 'A real channel is many times wider than a bacterium, and the enzymes are far too small to see. In a real biofilm the slime would bury the cells.',
  },
  tree: {
    file: 'evolution_tree_console.jpg',
    name: 'The research station',
    alt: 'A lab bench with a glass screen that shows a branching tree of phages in eight eras and seven badges.',
    spots: [
      [18.6, 46.2, 'Common ancestor', 'Every branch on the screen leads back to this one.'],
      [28, 46.8, 'Branch point', 'One family splits. From here on, each side changes on its own.'],
      [
        63.5,
        30.2,
        'The "apex"',
        "Drawn as a finish line, but evolution doesn't have one. These are just the branches that are alive today.",
      ],
      [77.3, 41.8, 'Your credentials', 'The seven badges you can earn.'],
      [
        38.5,
        90.2,
        'Petri dishes',
        'Clear spots in a layer of bacteria are places where phages have won.',
      ],
      [
        94,
        65.8,
        'Microscope',
        'Good for bacteria. A phage is too small for it and needs an electron microscope.',
      ],
    ],
    off: 'Real family trees keep branching, and most branches end. Nothing climbs toward a top. The word on the button means nothing: the image generator made it up.',
  },
};
const OPT_ICON = {
  'Favor the burst': 'grow',
  'Mutate tail fibers': 'mutate',
  'Switch to one target': 'target',
  'Diversify tail fibers': 'lineage',
  'Enter the lytic cycle': 'virus',
  'Switch to lysogenic latency': 'sleep',
  'Replicate fast': 'grow',
  'Invest in anti-CRISPR': 'shield',
  'Exploit gene transfer': 'share',
  'Maximize cell lysis': 'virus',
  'Stay a specialist': 'target',
  'Expand to many hosts': 'lineage',
  'Deploy biofilm depolymerase': 'tool',
  'Mix a broad lytic cocktail': 'flask',
  'Train it by coevolution': 'retry',
  "Freeze today's champion": 'trophy',
  'An ongoing arms race': 'retry',
  'One final champion': 'trophy',
};
// ---------- the eight phage eras ----------
// Each era opens with one of these dilemmas. The two versions change the conditions, and often the answer with them.
// opts: [strategy, holds up?, why not, what it means, icon]. LAB below holds a classic experiment for a second visit.
const CASE = {
  soup: {
    era: 'Ancestral Phage',
    fig: 'attach',
    title: 'Grip or burst?',
    name: 'There is no best phage, only a good fit',
    concept:
      'A phage drifts until its <b>tail fibers</b> touch the right bacterium. It injects its DNA, and then this kind can only do one thing: copy itself and burst out.',
    found:
      'In a crowded lawn, phages with a loose grip spread further. In open water, a strong grip pays. What is useful depends on the surroundings.',
    link: 'Your first cells have no perfect design either. More copies means more chances that one of them fits.',
    src: 'Gallet and others, 2009; Shao and Wang, 2008',
    brief:
      'In the lab, the best design depended on the surroundings. Here the food is running out. How many copies do you want by then?',
    recall: 'Lots of offspring means lots of chances. Are you giving luck enough of them?',
    v: [
      {
        setup:
          'The bacteria grow in a thick, <b>crowded lawn</b>. Every new phage has hosts all around it. You can push your phage in one direction.',
        q: 'Which change makes more phages in a crowded lawn?',
        opts: [
          ['Favor the burst', 1, '', 'Keep a loose grip, spread far, make many'],
          [
            'Mutate tail fibers',
            0,
            'A sticky phage grabs the first thing it bumps into, right where it was made. It spread less and left fewer offspring.',
            'Hold on to every bacterium faster',
          ],
        ],
      },
      {
        setup:
          'The bacteria float in <b>open water</b>, far apart. A phage can drift for a long time before it touches one.',
        q: 'Which change helps most when hosts are hard to find?',
        opts: [
          ['Mutate tail fibers', 1, '', 'Hold on to every bacterium faster'],
          [
            'Favor the burst',
            0,
            "More offspring don't help much if they bump into a host and slip off again. Out here every meeting counts.",
            'Keep a loose grip, make many',
          ],
        ],
      },
    ],
    chart: {
      t: 'New phages made, compared',
      bars: [
        ['Lawn, loose grip', 88, 0.08],
        ['Lawn, strong grip', 41, 0.1],
        ['Water, loose grip', 35, 0.1],
        ['Water, strong grip', 80, 0.08],
      ],
    },
    read: [
      'What do the bars say about grip?',
      ['The best grip depends on where the bacteria are', 1],
      ['A stronger grip is always better', 0],
    ],
  },
  swap: {
    era: 'Receptor Adaptation',
    fig: 'receptor',
    title: 'New locks, new keys',
    name: 'New targets split a family',
    concept:
      "Phages grab proteins in a bacterium's outer skin, such as <b>OmpC</b> and <b>OmpF</b>. Bacteria that change or lose the protein escape. Then the phage needs another way in.",
    found:
      'With one kind of door, phages got better at it and lost the other. With both, the family split into two kinds, each with its own door. New species can begin this way.',
    link: 'Your cells need a key of their own, against heat. Your neighbors already have it: [shield].',
    src: 'Meyer and others, 2016',
    brief:
      'The phages had to evolve their new key. Your neighbors already have [shield]. What is the faster way to get it?',
    recall: 'The key you need already exists next door. Have you tried the neighbors?',
    v: [
      {
        setup:
          'Your phage can use two doors. But every bacterium in this flask has <b>lost the orange one</b>. Only blue is left.',
        q: 'Which strategy wins over many generations?',
        opts: [
          ['Switch to one target', 1, '', 'Get better at blue, let orange go'],
          [
            'Diversify tail fibers',
            0,
            'A key for a door that is gone earned nothing. Phages that only cared about blue took over.',
            'Keep keys for both doors',
          ],
        ],
      },
      {
        setup:
          'Half of the bacteria have only the <b>orange</b> door, the other half only the <b>blue</b> one. Your phage can use both, but neither very well.',
        q: 'What will the phage family do over many generations?',
        opts: [
          ['Diversify tail fibers', 1, '', 'Split into two kinds, one for each door'],
          [
            'Switch to one target',
            0,
            'That would leave half of the bacteria for someone else. Phages that specialized in them filled the gap.',
            'Everyone goes for the same door',
          ],
        ],
      },
    ],
    chart: {
      t: 'Phages that use each door, out of 100',
      bars: [
        ['Only blue: blue', 96, 0.03],
        ['Only blue: orange', 4, 0.4],
        ['Both doors: blue', 52, 0.08],
        ['Both doors: orange', 48, 0.08],
      ],
    },
    read: [
      'What happened when both doors were there?',
      ['The family split into two kinds', 1],
      ['Every phage became good at both doors', 0],
    ],
  },
  nitro: {
    era: 'Lysogenic Symbiosis',
    fig: 'lysogeny',
    title: 'Burst out or move in?',
    name: 'Timing decides between burst and wait',
    concept:
      "Some phages don't have to kill. An enzyme called <b>integrase</b> writes their DNA into the host's chromosome. There it sleeps as a <b>prophage</b> and is copied each time the bacterium divides.",
    found:
      'Bursting phages win while healthy hosts are plentiful. Once hosts run out, phages that sleep in the DNA pull ahead.',
    link: "A sleeping phage is carried along until its moment comes. So is [half]: it can't save you alone, but it sets up the second step.",
    src: 'Berngruber and others, 2013',
    brief:
      'A sleeping phage is copied with every division. What does that say about [half], while you wait for the second step?',
    recall: 'You have [half]. A sleeping phage still got copied each time its host did. What now?',
    v: [
      {
        setup:
          'An outbreak has just begun. The flask is full of <b>healthy bacteria</b>, and two kinds of phage compete for them.',
        q: 'Which strategy gets ahead right now?',
        opts: [
          ['Enter the lytic cycle', 1, '', 'Copy fast, burst, infect the next'],
          [
            'Switch to lysogenic latency',
            0,
            'With so many fresh hosts around, the bursting phages got to them first.',
            'Move into the DNA and wait',
          ],
        ],
      },
      {
        setup:
          'The outbreak has been running for a while. <b>Most bacteria are already infected</b>, and few healthy ones are left.',
        q: 'Which strategy gets ahead now?',
        opts: [
          ['Switch to lysogenic latency', 1, '', 'Move into the DNA and wait'],
          [
            'Enter the lytic cycle',
            0,
            'Its offspring had almost nowhere to go, while the hidden phages were copied with every division.',
            'Copy fast, burst, infect the next',
          ],
        ],
      },
    ],
    chart: {
      t: 'Share of bursting phages, out of 100',
      bars: [
        ['Start', 50, 0.04],
        ['Early outbreak', 83, 0.08],
        ['Late outbreak', 21, 0.2],
      ],
    },
    read: [
      'Why did the bursting phages fall behind later?',
      ['They ran out of fresh hosts', 1],
      ['They got tired', 0],
    ],
  },
  oxygen: {
    era: 'CRISPR Arms Race',
    fig: 'crispr',
    title: 'Jam it or outrun it?',
    name: 'Variety is a shield',
    concept:
      'Bacteria can keep snippets of old phage DNA. <b>CRISPR-Cas</b> proteins use them to find and cut matching phages. Some phages fight back with <b>anti-CRISPR</b> (Acr) proteins that jam the cutters.',
    found:
      'A defense that everyone shares is easy to slip past with one mutation. Many different defenses wiped the phages out. That may be why some phages carry genes that jam CRISPR altogether.',
    link: "Some dangers can be outrun by copying fast. Oxygen can't. You need the right gene: [oxy].",
    src: 'van Houte and others, 2016; Bondy-Denomy and others, 2013',
    brief:
      'Fast copying beat a simple defense, but not a varied one. Which kind of danger is oxygen?',
    recall: "Speed didn't beat the varied defense. Is speed alone helping you against oxygen?",
    v: [
      {
        setup:
          'Every bacterium in this flask holds the <b>same snippet</b> of phage DNA. One changed letter in the phage can be enough to slip past.',
        q: 'What is the quickest way past this defense?',
        opts: [
          ['Replicate fast', 1, '', 'Many copies, and one of them may slip past'],
          [
            'Invest in anti-CRISPR',
            0,
            "It would work, but it wasn't needed here. Against one shared snippet, a single mutation was enough.",
            'Evolve a gene that jams the cutters',
          ],
        ],
      },
      {
        setup:
          'The bacteria in this flask hold <b>many different snippets</b>. Slip past one of them, and the next still recognizes you.',
        q: 'What gives your phage a chance here?',
        opts: [
          ['Invest in anti-CRISPR', 1, '', 'Carry a gene that jams the cutters'],
          [
            'Replicate fast',
            0,
            'One mutation fools one snippet. Against many at once, the phages quickly died out.',
            'Many copies, and one of them may slip past',
          ],
        ],
      },
    ],
    chart: {
      t: 'Phages left after a few days, compared',
      bars: [
        ['Same snippet', 78, 0.1],
        ['A few snippets', 34, 0.15],
        ['Many snippets', 2, 0],
      ],
    },
    read: [
      'What stopped the fast-mutating phages?',
      ['Many different snippets at once', 1],
      ['Bacteria that divided faster', 0],
    ],
  },
  merger: {
    era: 'Transduction & HGT',
    fig: 'transduction',
    res: 'lysis',
    title: 'A parcel by mistake',
    name: 'Phages move genes by accident',
    concept:
      "Packing a new phage is messy work. Now and then a shell is filled with a piece of the <b>host's</b> DNA. At the next bacterium it delivers genes instead of an infection. This is <b>transduction</b>, one kind of horizontal gene transfer (HGT).",
    found:
      'Phages sometimes pack a piece of host DNA and deliver it to the next cell. Bacteria with a sleeping phage picked up drug resistance from their rivals this way.',
    link: 'A phage can carry one gene into a cell. Now a whole cell is about to move in, genes and all.',
    src: 'Zinder and Lederberg, 1952; Haaber and others, 2016',
    brief:
      'A phage has to reach a cell before it can deliver anything. How many of yours should be ready with [pump]?',
    recall:
      'Every delivery was a matter of luck, so numbers helped. Are enough [pump] cells knocking on the door?',
    v: [
      {
        setup:
          'Bacteria with a sleeping phage share a flask with rivals that carry an <b>antibiotic resistance</b> gene. You are about to add the antibiotic.',
        q: 'What gives the bacteria with the phage their best chance?',
        opts: [
          ['Exploit gene transfer', 1, '', "Some phages bring back a rival's genes"],
          [
            'Maximize cell lysis',
            0,
            "Bursting rivals makes room, but it doesn't stop the antibiotic. Only cells that got the resistance gene kept growing.",
            'Burst as many rivals as possible',
          ],
        ],
      },
      {
        setup:
          "There is <b>no antibiotic</b> in this flask. One phage is strict and packs only its own DNA. Another is sloppy and often packs the host's.",
        q: 'Which one leaves more phage offspring?',
        opts: [
          ['Maximize cell lysis', 1, '', 'Fill every shell with phage DNA'],
          [
            'Exploit gene transfer',
            0,
            "A shell filled with host DNA can't make new phages. Here, every wrong parcel is an offspring lost.",
            'Send host genes along now and then',
          ],
        ],
      },
    ],
    chart: {
      t: 'Bacteria still growing with the antibiotic, compared',
      bars: [
        ['No phage', 1, 0],
        ['Rivals lack the gene', 2, 0],
        ['Rivals have the gene', 64, 0.1],
      ],
    },
    read: [
      'Where did the resistance come from?',
      ['From the rivals, carried over by phages', 1],
      ['The antibiotic created it', 0],
    ],
  },
  together: {
    era: 'Multi-Host Expansion',
    fig: 'attach',
    title: 'One host or many?',
    name: 'Being good at everything has a price',
    concept:
      'Most phages infect only a few strains. A mutation in the part that grabs the host can add a new one and make the phage a <b>generalist</b>. Often it then gets worse at its old host.',
    found:
      'Most mutations that let a phage infect a new host made it worse at the old one. But when rivals crowd the old host, the price is worth paying.',
    link: 'Sticking together has a price too: less food and less room for each cell. With hunters around, it can be worth it.',
    src: 'Duffy and others, 2006; Bono and others, 2013',
    brief:
      'A new host had a price, and paid off once life got harder. What could make sticking together pay off for you?',
    recall:
      'Generalists took off once there was pressure. Are there enough [glue] cells to face the hunter?',
    v: [
      {
        setup:
          "There is <b>plenty of the usual host</b> for everyone. A mutant appears that can also infect a second species, which isn't around right now.",
        q: 'Which strategy does better here?',
        opts: [
          ['Stay a specialist', 1, '', 'Stay as good as possible at one host'],
          [
            'Expand to many hosts',
            0,
            'Most mutations that opened a new host made the phage worse at the old one. Here the old one is all there is.',
            'Accept a price to reach more hosts',
          ],
        ],
      },
      {
        setup:
          "The usual host is <b>overcrowded with rival phages</b>. A second species nearby hasn't been touched yet.",
        q: 'Which strategy takes off now?',
        opts: [
          ['Expand to many hosts', 1, '', 'Accept a price to reach more hosts'],
          [
            'Stay a specialist',
            0,
            'Too many phages were fighting over the same host. Mutants with a host to themselves took off.',
            'Stay as good as possible at one host',
          ],
        ],
      },
    ],
    chart: {
      t: 'Nine mutations that opened a new host',
      note: 'Counts from the 2006 paper',
      bars: [
        ['Worse at the old host', 7, 0],
        ['No price found', 2, 0],
      ],
    },
    read: [
      'What do the bars say about reaching new hosts?',
      ['It usually has a price, but not always', 1],
      ['It never costs anything', 0],
    ],
  },
  land: {
    era: 'Synthetic Co-Evolution',
    fig: 'chip',
    title: 'Cut through or mix it up?',
    name: 'Match the tool to the problem',
    concept:
      'Bacteria can hide in slime, a <b>biofilm</b> that keeps drugs and phages out. Engineers can give a phage an extra gene for a <b>slime-cutting enzyme</b> (a depolymerase), and watch it work in tiny channels on a chip.',
    found:
      'A phage with a slime-cutting gene left about 100 times fewer bacteria than the same phage without it. Against escape by mutation, a mix of three phages worked better than any single one.',
    link: 'Engineers move genes on purpose. Nature did it first, when genes from soil microbes ended up in land plants.',
    src: 'Lu and Collins, 2007; Gu and others, 2012',
    brief:
      'Engineers can put a gene where they want it. Nature needs a crowd and some luck. How big should your crowd of carriers be?',
    recall:
      'No engineer will deliver this gene for you. Is your colony big enough to reach the plants?',
    v: [
      {
        setup:
          'The bacteria on this chip sit in a thick layer of <b>slime</b>. Ordinary phages do only part of the job.',
        q: 'What should you build?',
        opts: [
          ['Deploy biofilm depolymerase', 1, '', 'Give the phage a slime-cutting gene'],
          [
            'Mix a broad lytic cocktail',
            0,
            'More kinds of phage still face the same slime. Cutting it was what made the difference.',
            'Combine phages with different targets',
          ],
        ],
      },
      {
        setup:
          'These bacteria float freely, <b>without any slime</b>. The trouble is that a few always mutate and escape your phage.',
        q: 'What makes escaping harder?',
        opts: [
          ['Mix a broad lytic cocktail', 1, '', 'Combine phages with different targets'],
          [
            'Deploy biofilm depolymerase',
            0,
            'There is no slime to cut here. Escaping several phages at once takes several lucky mutations, and that is much rarer.',
            'Give the phage a slime-cutting gene',
          ],
        ],
      },
    ],
    chart: {
      t: 'Bacteria left in the slime, out of 100,000',
      max: 1e5,
      note: 'Rounded from the 2007 paper',
      bars: [
        ['Plain phage', 300, 0],
        ['With slime cutter', 3, 0],
      ],
    },
    read: [
      'How much better did the slime cutter do?',
      ['About 100 times fewer bacteria were left', 1],
      ['About twice as good', 0],
    ],
  },
  today: {
    era: 'Primordial Apex',
    fig: 'tree',
    title: 'The unbeatable phage',
    name: 'There is no final winner',
    concept:
      'Bacteria change to escape. Phages change to catch up. Round and round it goes, and this is <b>coevolution</b>. "Apex" sounds like the top of a ladder. Let\'s test whether there is one.',
    found:
      'A phage that evolved together with bacteria for 28 days held them back three to eight times longer. But neither side wins for good. Each change is answered by another.',
    link: 'Now play the other side of the arms race. You are the germ, and the doctor has an antibiotic.',
    src: 'Buckling and Rainey, 2002; Borin and others, 2021',
    brief:
      'This time we play the germ, to learn how it escapes. Where will its resistance come from?',
    recall: 'Escape only works if it is there before the attack. Is it?',
    v: [
      {
        setup:
          'You need a phage against a stubborn infection <b>next month</b>. As soon as you use it, the bacteria will start to evolve.',
        q: 'How do you prepare?',
        opts: [
          ['Train it by coevolution', 1, '', 'Let it evolve against the bacteria first'],
          [
            "Freeze today's champion",
            0,
            'Bacteria could escape the untrained phage in a single step. Against the trained one they needed several.',
            'Keep the phage that kills best right now',
          ],
        ],
      },
      {
        setup:
          "Bacteria and phages have shared the same tubes for <b>hundreds of generations</b>. You test them against each other's ancestors.",
        q: 'What do you expect to find?',
        opts: [
          ['An ongoing arms race', 1, '', 'Both sides keep changing'],
          [
            'One final champion',
            0,
            'Both kept changing. Bacteria resisted more and more phages, and phages infected more and more bacteria.',
            'One phage has won for good',
          ],
        ],
      },
    ],
    chart: {
      t: 'How long the bacteria were held back, compared',
      bars: [
        ['Untrained phage', 10, 0],
        ['Trained phage', 50, 0.3],
      ],
    },
    read: [
      'What did evolving together do for the phage?',
      ['It kept working for longer', 1],
      ['It made no difference', 0],
    ],
  },
};
// ---------- classic experiments, one per era, for the second visit ----------
// right answers never change; the question, the order of the answers and the exact numbers do.
// bars: [label, value, wobble]. The numbers are made up to show the published pattern, and the game says so.
const LAB = {
  soup: {
    fig: 'attach',
    title: 'Which came first?',
    name: 'Mutation comes before the test',
    edge: 'Lucky mistakes are 1.4 times more likely when you Grow.',
    found:
      'Mutations happen by chance, before anyone needs them. The phages only reveal which bacteria already had one.',
    link: "Your cells can't order a food-maker gene either. It has to turn up by luck, and more copies means more luck.",
    src: 'Luria and Delbrück, 1943',
    v: [
      {
        q: 'When did the resistance mutations happen?',
        setup:
          'You grow six separate flasks of bacteria, then add phages to all of them at the same moment. Nearly everything dies, but a few bacteria <b>resist</b>.',
        opts: [
          ['Before the phages came, by chance', 1],
          [
            'When the phages came, because they were needed',
            0,
            'Then all six flasks would have about the same number of survivors.',
          ],
          [
            'Slowly, as every cell got used to the phages',
            0,
            'Then most cells in each flask would live. Only a handful did.',
          ],
        ],
      },
      {
        q: 'If mutations happen by chance, before the phages arrive, what will six flasks look like?',
        setup:
          'You will grow six separate flasks of bacteria and hit them all with phages. Before you do, predict the number of survivors in each.',
        opts: [
          ['Very uneven: most have few, one may have lots', 1],
          [
            'All about the same',
            0,
            'That is what you would see if meeting phages caused the mutations.',
          ],
          [
            'No survivors at all',
            0,
            'Each flask holds millions of cells, so even rare mistakes show up in some of them.',
          ],
        ],
      },
    ],
    chart: {
      t: 'Survivors in each flask',
      bars: [
        ['A', 1, 0],
        ['B', 0, 0],
        ['C', 4, 0.5],
        ['D', 96, 0.2],
        ['E', 0, 0],
        ['F', 6, 0.4],
      ],
    },
    read: [
      'What makes flask D so different?',
      ['A lucky mutation happened early there, and its family grew', 1],
      ['The phages forgot to attack it', 0],
    ],
  },
  swap: {
    fig: 'lysis',
    title: 'Two phages, one host',
    name: 'Genes can jump sideways',
    edge: 'Share is 20% more likely to work.',
    found:
      'When two phages infect the same bacterium, some of their offspring carry genes from both. Phage genomes are patchworks.',
    link: 'Cells near the hot vents did something similar. Your neighbors already hold the gene you need.',
    src: 'Hershey and Rotman, 1949; Hendrix and others, 1999',
    v: [
      {
        q: 'What will come out of the bacterium?',
        setup:
          'Two phages infect the <b>same</b> bacterium. Phage 1 can enter a new host. Phage 2 makes unusually large holes in a layer of bacteria.',
        opts: [
          ['Mostly the two parent types, plus some with both traits', 1],
          [
            'Only exact copies of the two parents',
            0,
            'Some offspring had both traits, so DNA was swapped inside the host.',
          ],
          [
            'Phages that are all halfway between the two',
            0,
            'Genes are not paint. Each phage gets one version or the other, not a blend.',
          ],
        ],
      },
      {
        q: 'A phage with both traits appears. How did it get them?',
        setup:
          'Two different phages infected the <b>same</b> bacterium. Among the offspring you find a few that can enter a new host <b>and</b> make large holes.',
        opts: [
          ['The two phages swapped DNA inside the host', 1],
          [
            'It mutated twice, by luck',
            0,
            'Double mutants would be far rarer than what you counted.',
          ],
          [
            'It learned the trick from the other phage',
            0,
            "Phages can't learn. A new trait needs new DNA.",
          ],
        ],
      },
    ],
    chart: {
      t: 'Offspring, out of 100',
      bars: [
        ['Like phage 1', 45, 0.06],
        ['Like phage 2', 44, 0.06],
        ['Both traits', 6, 0.3],
        ['Neither', 5, 0.3],
      ],
    },
    read: [
      'What do the two small bars tell you?',
      ['Traits were reshuffled into new combinations', 1],
      ['The counting went wrong', 0],
    ],
  },
  nitro: {
    fig: 'receptor',
    title: 'A new way in',
    name: 'Big changes come in steps',
    edge: 'One of your first cells already carries [half].',
    found:
      'Phage lambda learned to use a new door into its host through several mutations. The early ones helped with the old door and set the stage for the rest.',
    link: 'Your nitrogen gene needs two steps as well, and the first one is only halfway.',
    src: 'Meyer and others, 2012',
    v: [
      {
        q: 'How will the phage get through the new door?',
        setup:
          "A phage enters bacteria through one door in their skin. The bacteria start making <b>fewer</b> of those doors. There is another kind of door the phage can't use yet.",
        opts: [
          ['Several mutations, where the early ones already help', 1],
          [
            'One giant lucky jump',
            0,
            'No single mutation opened the new door. It took several together.',
          ],
          [
            'It will study the door and adapt to it',
            0,
            "Phages can't plan. Mutations are random, and the useful ones spread.",
          ],
        ],
      },
      {
        q: 'You repeat the experiment many times. Will the phage always reach the new door?',
        setup:
          'In some flasks, a phage has gained a <b>new way into</b> its host. It took several mutations. You start again from the beginning with fresh flasks.',
        opts: [
          ['Sometimes. It depends on what happened earlier', 1],
          [
            'Always. Evolution knows where it is going',
            0,
            'In some flasks the bacteria changed in ways that shut the path off.',
          ],
          [
            'Never again. It was a miracle',
            0,
            'It happened in more than one flask, because each step helped.',
          ],
        ],
      },
    ],
    chart: {
      t: 'Infections that work, out of 100',
      bars: [
        ['Old door, start', 38, 0.1],
        ['Old door, early steps', 69, 0.1],
        ['New door, early steps', 0, 0],
        ['New door, all steps', 46, 0.1],
      ],
    },
    read: [
      'Why did the early steps spread at all?',
      ['They already made the old door easier to use', 1],
      ['They were saving up for the new door', 0],
    ],
  },
  oxygen: {
    fig: 'lysogeny',
    title: 'Burst or hide?',
    name: 'Sometimes waiting wins',
    edge: 'Oxygen waves hit your cells 20% more gently, until the last one.',
    found:
      'Some phages can burst their host now, or hide in its DNA. They leave a signal behind, and hide when so much of it builds up that fresh hosts must be running out.',
    link: 'The oxygen comes in waves. Your cells face the same choice: grow now, or sit tight.',
    src: 'Erez and others, 2017',
    v: [
      {
        q: 'The signal is building up. What should the phage do?',
        setup:
          'This phage can <b>burst</b> a bacterium right away, or <b>hide</b> in its DNA and wait. Every infection leaves a little signal molecule behind.',
        opts: [
          ['Hide. Lots of infections means few fresh hosts', 1],
          [
            'Burst faster, to beat the others',
            0,
            'With few fresh hosts left, the new phages would have nowhere to go.',
          ],
          [
            'Ignore it. The signal is just waste',
            0,
            'Adding only the signal changed what the phages did, so they respond to it.',
          ],
        ],
      },
      {
        q: 'Why would a phage ever choose to hide?',
        setup:
          'Inside a bacterium, this phage could make many copies and burst out. But when a certain signal from earlier infections is strong, it often <b>hides in the DNA</b> instead.',
        opts: [
          ['Bursting is wasted when few fresh hosts are left', 1],
          [
            'It is tired from infecting',
            0,
            "Phages don't get tired. The choice followed the amount of signal.",
          ],
          [
            'It wants to protect the bacterium',
            0,
            "Phages don't want anything. Hiding stays common because those phages left more offspring.",
          ],
        ],
      },
    ],
    chart: {
      t: 'Phages that hide, out of 100',
      bars: [
        ['No signal', 19, 0.2],
        ['Some signal', 40, 0.15],
        ['Lots of signal', 72, 0.1],
      ],
    },
    read: [
      'What is the signal really measuring?',
      ['How many infections have already happened', 1],
      ['How big the bacterium is', 0],
    ],
  },
  merger: {
    fig: 'lysogeny',
    title: 'The guest that stayed',
    name: 'A guest can change its host',
    edge: 'Moving in works 20% more often.',
    found:
      'A phage can write its DNA into a bacterium and stay. The cholera germ makes its toxin with a gene that a phage brought in.',
    link: 'You are about to watch a much bigger guest move in, and never leave.',
    src: 'Waldor and Mekalanos, 1996',
    v: [
      {
        q: 'Where did the toxin gene come from?',
        setup:
          'Some cholera bacteria are harmless. Others make a dangerous <b>toxin</b>. You find a phage that can write its own DNA into the harmless ones.',
        opts: [
          ['The phage brought it and stayed', 1],
          [
            'The bacteria invented it to fight the phage',
            0,
            'Bacteria without the phage DNA had no toxin gene at all.',
          ],
          [
            "It came from the sick person's cells",
            0,
            "The gene sits in the phage's DNA, not in human DNA.",
          ],
        ],
      },
      {
        q: "The phage's DNA is now part of the bacterium. What happens when it divides?",
        setup:
          'A phage has written its DNA into a harmless bacterium. The bacterium lives on, and now makes a <b>toxin</b>.',
        opts: [
          ["Both daughters get the phage's genes too", 1],
          [
            'The phage DNA is left behind',
            0,
            "It is copied together with everything else in the bacterium's DNA.",
          ],
          [
            'The daughters go back to being harmless',
            0,
            'They keep the toxin gene, so they keep the toxin.',
          ],
        ],
      },
    ],
    chart: {
      t: 'Families that make toxin, out of 100',
      bars: [
        ['No phage', 0, 0],
        ['Phage, gene removed', 0, 0],
        ['Phage inside', 93, 0.08],
      ],
    },
    read: [
      'What does the middle bar prove?',
      ["It is the phage's gene that matters, not just being infected", 1],
      ['Phages are harmless', 0],
    ],
  },
  together: {
    fig: 'crispr',
    title: 'Strength in numbers',
    name: "A crowd can do what one can't",
    edge: 'Room for 10 more cells, and lucky mistakes are 1.5 times more likely when you Grow.',
    found:
      'CRISPR lets bacteria cut up phage DNA. Some phages carry a gene that jams it, but one phage is rarely enough. The first ones weaken the cell, and later ones get through.',
    link: "One small cell can't stop a hunter either. A clump can.",
    src: 'Bondy-Denomy and others, 2013; Borges and others, 2018; Landsberger and others, 2018',
    v: [
      {
        q: 'Which attack will beat the defense?',
        setup:
          'These bacteria have <b>CRISPR</b>, a defense that cuts up phage DNA. Your phages carry a gene that can jam it, but only partly.',
        opts: [
          ['A crowd: early phages jam it, later ones get in', 1],
          [
            'A single phage: having the gene is enough',
            0,
            'Below a certain number the phages died out, even with the gene.',
          ],
          [
            "The number doesn't matter",
            0,
            'Same phage, same bacteria. Only the number changed, and so did the result.',
          ],
        ],
      },
      {
        q: 'A small dose of phages dies out. A big dose of the same phage spreads. Why?',
        setup:
          'The bacteria have <b>CRISPR</b>, which cuts up phage DNA. The phages carry a gene that partly jams it.',
        opts: [
          ['Each failed attack leaves the cell weaker for the next', 1],
          ['Big doses contain stronger phages', 0, 'It was the same phage in every dose.'],
          [
            'The bacteria give up when they see a crowd',
            0,
            "Bacteria can't count phages. The jamming piled up inside them.",
          ],
        ],
      },
    ],
    chart: {
      t: 'Bacteria beaten, out of 100',
      bars: [
        ['Few phages', 2, 0],
        ['Some phages', 11, 0.3],
        ['Many phages', 86, 0.08],
      ],
    },
    read: [
      'What is the pattern?',
      ['Below a certain number they fail, above it they win', 1],
      ['Every phage does equally well alone', 0],
    ],
  },
  land: {
    fig: 'transduction',
    title: 'Borrowed sunlight',
    name: 'Viruses carry useful genes',
    edge: 'One of your first bacteria already carries the [sig] handshake gene.',
    found:
      'Ocean phages carry photosynthesis genes that came from bacteria, and switch them on during an infection. Viruses move genes around the living world.',
    link: 'Now move a gene much further: from soil bacteria into plants.',
    src: 'Mann and others, 2003; Lindell and others, 2005',
    v: [
      {
        q: 'How does the phage keep the power on?',
        setup:
          "Some ocean bacteria live on sunlight. When a phage infects one, the bacterium's own sunlight genes <b>wind down</b>. But the phage needs that energy to copy itself.",
        opts: [
          ['It brings its own copy of a sunlight gene', 1],
          [
            "It doesn't need energy",
            0,
            'Phage copying depended on photosynthesis, so it needs the power.',
          ],
          ['The bacterium works harder to help it', 0, "The bacterium's own genes wound down."],
        ],
      },
      {
        q: 'Why would a virus carry a gene for using sunlight?',
        setup:
          "You read the DNA of a phage that infects ocean bacteria, and find a gene for <b>photosynthesis</b>. Phages can't photosynthesize.",
        opts: [
          ['Its ancestors picked it up from bacteria, and it helps during infection', 1],
          [
            'It is junk with no job',
            0,
            'The gene is switched on during infection, and its protein builds up.',
          ],
          [
            'The phage is slowly turning into a plant',
            0,
            'It uses the gene inside its host. It is still a virus.',
          ],
        ],
      },
    ],
    chart: {
      t: 'Sunlight protein during infection',
      bars: [
        ['Host-made, start', 90, 0.06],
        ['Host-made, end', 34, 0.1],
        ['Phage-made, start', 0, 0],
        ['Phage-made, end', 52, 0.1],
      ],
    },
    read: [
      'What happened during the infection?',
      ["The phage's version built up while the host's ran down", 1],
      ['The host made more and more protein', 0],
    ],
  },
  today: {
    fig: 'receptor',
    title: 'The trap',
    name: 'Evolution has trade-offs',
    edge: 'Share is 25% more likely to work: you know which gene to watch.',
    found:
      'One phage grabs the very pump that bacteria use to spit out antibiotics. Bacteria that change the pump escape the phage, but then the drugs work again.',
    link: 'First, find out how resistance wins. Then use this against it.',
    src: 'Chan and others, 2016',
    v: [
      {
        q: 'The germs evolve to escape the phage. What happens to their drug resistance?',
        setup:
          'These germs survive antibiotics by <b>pumping the drug out</b>. You find a phage that grabs onto exactly that pump to get in.',
        opts: [
          ['It drops: a changed pump lets the drug back in', 1],
          [
            'It rises: they are tougher all round',
            0,
            'Escaping the phage broke the pump, and the pump was their drug defense.',
          ],
          [
            'Nothing: the two have no link',
            0,
            'The phage and the drug both depend on the same pump.',
          ],
        ],
      },
      {
        q: 'You have three phages. Which one makes evolution work for the doctor?',
        setup:
          'These germs survive antibiotics by <b>pumping the drug out</b>. Whatever phage you use, some germs will evolve to escape it.',
        opts: [
          ['One that grabs the drug pump', 1],
          [
            'One that grabs a sugar gate',
            0,
            'Germs could change the gate and keep the pump, so the drug would still fail.',
          ],
          [
            'Whichever kills fastest',
            0,
            'Some germs would still escape, with their pumps working.',
          ],
        ],
      },
    ],
    chart: {
      t: 'Drug needed to stop the germs',
      bars: [
        ['Before the phage', 64, 0.1],
        ['After escaping it', 8, 0.3],
      ],
    },
    read: [
      'Escaping the phage cost the germs something. What?',
      ['Their protection against the drug', 1],
      ['Their ability to divide', 0],
    ],
  },
};
// After The Antibiotic: put the last experiment to work. Every plan can be tried until one holds.
const PLAN = {
  q: 'Resistance won in your simulation. How do you treat the patient?',
  setup:
    'You now know how resistance spreads. These germs carry a gene for a <b>drug pump</b>, and you have found a phage that grabs that pump to get in. The doctor is waiting for your plan.',
  opts: [
    [
      'A phage that grabs the pump, together with the antibiotic',
      1,
      'Germs that keep the pump are open to the phage. Germs that change it are open to the drug. Either way, evolution works for the patient.',
    ],
    [
      'More of the same antibiotic',
      0,
      'Every germ left already carries the resistance gene. More drug only clears away their competition.',
    ],
    [
      'The phage alone, and stop the antibiotic',
      0,
      'Germs with a changed pump escape the phage, and now nothing is there to catch them.',
    ],
  ],
  real: 'A 2017 report describes a man with an infection that antibiotics could no longer stop. Doctors gave him a mix of phages and he recovered. It was one patient, and phage treatment is still being tested. <b>Never change a treatment yourself. Ask a doctor.</b>',
};

// ---------- Dr. Phage-Bot, the research agent ----------
// brief.by and recall.by belong to the classic experiments; the phage eras above bring their own lines.
// {g} is the gene that matters in this era. easy: a more direct version for Explorer.
const BOT = {
  brief: {
    by: {
      soup: 'Resistant bacteria were there before the phages came. So how many copies do you want before the food runs out?',
      swap: 'Phages swap genes inside a shared host. Who around here already has [shield]?',
      nitro:
        "The phage's first steps set the stage for the last one. What does that say about [half]?",
      oxygen: "A phage hides when bursting won't pay. Which turns would you hide on?",
      merger:
        'A phage can only move in if it reaches a host. How many cells should be ready with [pump]?',
      together: 'One phage failed where a crowd got through. How soon do you need a crowd?',
      land: 'Phages carry genes between hosts. How big should your crowd of carriers be?',
      today: 'We are playing the germ, to learn how resistance wins. Where will it come from?',
    },
    easy: {
      soup: 'Start with Grow. More cells means more chances for a lucky mistake.',
      swap: 'Grow once, then Share with the neighbors to get [shield].',
      nitro: 'Mutate early to get [half], then Grow so more cells can take the second step.',
      oxygen: 'Get [oxy] by sharing early. Shelter on turns 3, 5 and 7 if few cells have it.',
      merger: 'Get some [pump] cells first. Then Share so they can move in.',
      together: 'Grow once, then Mutate to find [glue] fast.',
      land: 'Grow a big colony first, then Share with the plants.',
      today: 'Get [res] from the neighbors before turn 4, then Grow.',
    },
  },
  teachRisk: {
    t: 'See <b>Next turn</b> above? That is the chance that a cell without {g} dies. What could you do before it climbs?',
  },
  teachMutate: {
    t: "<b>Mutate</b> can't pick a gene. It makes new ones 4 times more likely, but it breaks cells, and those don't count. When is that worth it?",
  },
  teachTap: {
    t: 'Tap any cell to read its genes. Tap the <b>cell counter</b> to see your gene spread as a graph.',
  },
  first: {
    t: 'There it is, a new gene! Nobody aimed for it. What decides whether it spreads now?',
    easy: 'A new gene! Now Grow, so it gets copied.',
  },
  flow: {
    t: 'That gene came from outside the family, not from a mistake. How would you make it common?',
    easy: 'You got a gene from outside! Now Grow, so it gets copied.',
  },
  lost: {
    t: "We had {g}, and now it is gone. Being useful didn't save it. What would make it harder to lose next time?",
    easy: "We lost {g} by bad luck. Make more copies of it next time, so one accident can't remove it.",
  },
  risk: {
    t: 'The danger just jumped. Which of your cells are protected, and what about the rest?',
    easy: "The danger just jumped. Shelter protects cells that don't have {g} yet.",
  },
  luck: {
    t: 'Those deaths had nothing to do with {g}. Is your colony big enough to take bad luck?',
  },
  load: {
    t: 'Lots of broken cells. They pass the damage on, and Mutate makes it worse. What could mend them?',
    easy: 'Lots of broken cells. Share mends some of them. Mutating now makes it worse.',
  },
  hid: {
    t: 'Hiding cost you a turn of growth but saved lives, like a phage waiting in DNA. When does hiding stop paying off?',
  },
  sweep: {
    t: "The share of cells with {g} has doubled. You didn't change a single cell. So what did?",
  },
  short: { t: 'Two turns left, and not enough {g} yet. What gives you the best odds now?' },
  empty: { t: 'No energy, and danger ahead. Only Grow is left. Would saving some have helped?' },
  repeat: {
    t: "Same move three times, and {g} hasn't spread. What are you expecting to change?",
    easy: 'Same move three times and no progress with {g}. Try something else.',
  },
  enough: {
    t: 'You have enough cells with {g} to win right now. What could still take that away?',
  },
  full: { t: 'The water is full, so there is no room for new copies. Who is using the space?' },
  recall: {
    by: {
      soup: 'Remember flask D? One early mutation made all the difference. Are you giving luck enough chances?',
      swap: 'In the lab, genes jumped between phages in the same host. Have you tried the neighbors?',
      nitro:
        'You have [half]. In the lab, early steps only paid off once enough phages carried them. What now?',
      oxygen: "The hiding phage waited when bursting wouldn't pay. Is this one of those turns?",
      merger:
        'The phage that moved in changed its host for good. Are enough [pump] cells knocking on the door?',
      together: 'Few phages failed, many got through. Do you have a crowd yet?',
      land: 'Phages spread genes by reaching many hosts. Is your colony big enough to reach the plants?',
      today: 'Resistance only matters if it is there before the dose. Is it?',
    },
  },
};
const NOTES = {
  variation: ['Luck makes the new', "A copying mistake gave you a gene that wasn't there before."],
  selection: [
    'Survivors change the crowd',
    'The share of cells with a useful gene doubled, because the others left fewer copies.',
  ],
  drift: [
    'Luck can also take away',
    'Cells died, or a gene vanished, for reasons that had nothing to do with being useful.',
  ],
  load: ["Most mistakes don't help", 'Broken copies piled up. Fast mutation has a price.'],
  flow: ['Genes from the outside', 'A gene arrived from another organism instead of a parent.'],
  timing: ['Sitting it out', 'Your cells survived a dangerous turn by not growing.'],
};
const RANK_TEXT = {
  er1: 'Early Researcher\u00a0I',
  er2: 'Early Researcher\u00a0II',
  er3: 'Early Researcher\u00a0III',
  jr: 'Junior Researcher',
  sr1: 'Senior Researcher\u00a0I',
  sr2: 'Senior Researcher\u00a0II',
  dist: 'Primordial Distinguished Scientist',
};
const GLOSSARY = [
  [
    'Phage',
    "Short for bacteriophage: a virus that infects bacteria. It can't infect human cells. Phages outnumber every other living or lifelike thing on Earth.",
  ],
  [
    'Lytic and lysogenic',
    'Two ways a phage can live. Lytic: copy fast and burst the host. Lysogenic: hide in its DNA and wait.',
  ],
  ['Capsid', 'The protein shell of a phage, with its DNA inside.'],
  [
    'Tail fibers',
    'The thin legs of some phages. They decide which bacteria the phage can hold on to.',
  ],
  ['Integrase', "The enzyme that writes a phage's DNA into the DNA of its host."],
  ['Transduction', 'A phage carries a piece of bacterial DNA into another bacterium by mistake.'],
  [
    'Biofilm',
    'Bacteria living together in slime they made themselves. The film on your teeth is one.',
  ],
  ['Depolymerase', 'An enzyme that cuts long chains into pieces, such as the chains in slime.'],
  ['Coevolution', 'Two living things that keep changing in answer to each other.'],
  ['Prophage', 'A phage that is hiding inside the DNA of a bacterium.'],
  [
    'Receptor',
    "The part of a cell's surface that a phage grabs to get in. Change it, and the phage is locked out.",
  ],
  ['Hypothesis', 'An idea you can test. A good one can turn out to be wrong.'],
  ['Mutation load', 'Damage that builds up when mistakes come faster than they are cleared away.'],
  ['Gene', 'A stretch of DNA with the instructions for one job.'],
  [
    'Mutation',
    'A change in DNA, often a copying mistake. Most do nothing, some do harm, a few help.',
  ],
  [
    'Natural selection',
    'Cells that fit their surroundings leave more copies. Nobody chooses. It just adds up.',
  ],
  [
    'Gene frequency',
    'The share of a population that carries a gene. Evolution is this number changing over time.',
  ],
  ['Genetic drift', 'Change caused by luck alone. It is strongest when a population is small.'],
  [
    'Gene duplication',
    'A gene gets copied twice. The spare is free to change and can take on a new job.',
  ],
  [
    'Horizontal gene transfer',
    'Passing genes to a neighbor instead of to offspring. Common in bacteria.',
  ],
  ['Plasmid', 'A small ring of DNA that bacteria copy and pass around.'],
  ['LUCA', 'The Last Universal Common Ancestor, which all known life descends from.'],
  ['Endosymbiosis', 'One living thing living inside another, to the benefit of both.'],
  ['ATP', 'The molecule cells use to move energy around. Your energy counter stands for it.'],
  ['Anti-CRISPR (Acr)', 'A small phage protein that jams CRISPR.'],
  ['CRISPR', 'A bacterial memory of past viruses, now also used by people as a gene-editing tool.'],
  ['BYA and MYA', 'Billion years ago and million years ago.'],
];
const HONEST = [
  [
    'A turn is not one generation',
    'Each turn stands for a huge stretch of time. Real new genes can take millions of years.',
  ],
  [
    "You can't steer evolution",
    "Your buttons change the odds, never the result. Real cells don't plan at all. Being stressed really can raise mutation rates in some bacteria.",
  ],
  [
    "One gene doesn't do it all",
    'Handling heat, oxygen or nitrogen takes many genes working together. We squeezed each set into one.',
  ],
  [
    'Branches, not a ladder',
    "Evolution isn't aiming at humans. This story follows one path through a huge tree, and bacteria are still thriving.",
  ],
  [
    'The experiments are real, the numbers are not',
    'Each lab experiment copies the idea of a published one. We made up most of the numbers to show the same pattern clearly. The charts say when they are real.',
  ],
  [
    'The pictures are illustrations',
    'They were made with an AI image generator, so sizes, colors and details are often off. Tap one to see what it gets wrong.',
  ],
  [
    'Phages are a model, not the ancestor',
    'The phage eras happen in the lab. The simulations are about the history of life, and phages are not its hero. Scientists study phages because they evolve in days, and the same rules apply to all life.',
  ],
  [
    'Dr. Phage-Bot is not an AI',
    "It follows a short list of fixed rules on your device. It doesn't learn, and it doesn't send anything anywhere.",
  ],
  ["Cells don't have faces", 'Sadly.'],
];
const SOURCES = [
  'Fondi M. (2011) Bioinformatics of Genome Evolution. Firenze University Press. The main source for the story.',
  'Weiss M. et al. (2016) The physiology and habitat of the last universal common ancestor. Nature Microbiology 1:16116. doi:10.1038/nmicrobiol.2016.116',
  'Moody E. et al. (2024) The nature of the last universal common ancestor and its impact on the early Earth system. Nature Ecology & Evolution 8:1654. doi:10.1038/s41559-024-02461-1',
  "Lyons T. et al. (2014) The rise of oxygen in Earth's early ocean and atmosphere. Nature 506:307. doi:10.1038/nature13068",
  'Martin W. et al. (2015) Endosymbiotic theories for eukaryote origin. Phil Trans R Soc B 370:20140330. doi:10.1098/rstb.2014.0330',
  'Herron M. et al. (2019) De novo origins of multicellularity in response to predation. Scientific Reports 9:2328. doi:10.1038/s41598-019-39558-8',
  'Emiliani G. et al. (2009) A horizontal gene transfer at the origin of phenylpropanoid metabolism. Biology Direct 4:7. doi:10.1186/1745-6150-4-7',
  'Antimicrobial Resistance Collaborators (2022) Global burden of bacterial antimicrobial resistance in 2019. Lancet 399:629. doi:10.1016/S0140-6736(21)02724-0',
  'Luria S. and Delbrück M. (1943) Mutations of bacteria from virus sensitivity to virus resistance. Genetics 28:491. doi:10.1093/genetics/28.6.491',
  'Hershey A. and Rotman R. (1949) Genetic recombination between host-range and plaque-type mutants of bacteriophage in single bacterial cells. Genetics 34:44. doi:10.1093/genetics/34.1.44',
  'Hendrix R. et al. (1999) Evolutionary relationships among diverse bacteriophages and prophages. PNAS 96:2192. doi:10.1073/pnas.96.5.2192',
  'Meyer J. et al. (2012) Repeatability and contingency in the evolution of a key innovation in phage lambda. Science 335:428. doi:10.1126/science.1214449',
  'Erez Z. et al. (2017) Communication between viruses guides lysis-lysogeny decisions. Nature 541:488. doi:10.1038/nature21049',
  'Waldor M. and Mekalanos J. (1996) Lysogenic conversion by a filamentous phage encoding cholera toxin. Science 272:1910. doi:10.1126/science.272.5270.1910',
  'Barrangou R. et al. (2007) CRISPR provides acquired resistance against viruses in prokaryotes. Science 315:1709. doi:10.1126/science.1138140',
  'Bondy-Denomy J. et al. (2013) Bacteriophage genes that inactivate the CRISPR/Cas bacterial immune system. Nature 493:429. doi:10.1038/nature11723',
  'Borges A. et al. (2018) Bacteriophage cooperation suppresses CRISPR-Cas3 and Cas9 immunity. Cell 174:917. doi:10.1016/j.cell.2018.06.013',
  'Landsberger M. et al. (2018) Anti-CRISPR phages cooperate to overcome CRISPR-Cas immunity. Cell 174:908. doi:10.1016/j.cell.2018.05.058',
  'Mann N. et al. (2003) Bacterial photosynthesis genes in a virus. Nature 424:741. doi:10.1038/424741a',
  'Lindell D. et al. (2005) Photosynthesis genes in marine viruses yield proteins during host infection. Nature 438:86. doi:10.1038/nature04111',
  'Chan B. et al. (2016) Phage selection restores antibiotic sensitivity in MDR Pseudomonas aeruginosa. Scientific Reports 6:26717. doi:10.1038/srep26717',
  'Schooley R. et al. (2017) Personalized bacteriophage-based therapeutic cocktails to treat a patient with a disseminated resistant Acinetobacter baumannii infection. Antimicrob Agents Chemother 61:e00954-17. doi:10.1128/AAC.00954-17',
  'Zinder N. and Lederberg J. (1952) Genetic exchange in Salmonella. J Bacteriol 64:679. doi:10.1128/jb.64.5.679-699.1952',
  'Buckling A. and Rainey P. (2002) Antagonistic coevolution between a bacterium and a bacteriophage. Proc R Soc B 269:931. doi:10.1098/rspb.2001.1945',
  'Duffy S. et al. (2006) Pleiotropic costs of niche expansion in the RNA bacteriophage phi 6. Genetics 172:751. doi:10.1534/genetics.105.051136',
  'Lu T. and Collins J. (2007) Dispersing biofilms with engineered enzymatic bacteriophage. PNAS 104:11197. doi:10.1073/pnas.0704624104',
  'Shao Y. and Wang I. (2008) Bacteriophage adsorption rate and optimal lysis time. Genetics 180:471. doi:10.1534/genetics.108.090100',
  'Gallet R. et al. (2009) High adsorption rate is detrimental to bacteriophage fitness in a biofilm-like environment. BMC Evol Biol 9:241. doi:10.1186/1471-2148-9-241',
  'Gu J. et al. (2012) A method for generation phage cocktail with great therapeutic potential. PLoS One 7:e31698. doi:10.1371/journal.pone.0031698',
  'Berngruber T. et al. (2013) Evolution of virulence in emerging epidemics. PLoS Pathog 9:e1003209. doi:10.1371/journal.ppat.1003209',
  'Bono L. et al. (2013) Competition and the origins of novelty: experimental evolution of niche-width expansion in a virus. Biol Lett 9:20120616. doi:10.1098/rsbl.2012.0616',
  'Haaber J. et al. (2016) Bacterial viruses enable their host to acquire antibiotic resistance genes from neighbouring cells. Nat Commun 7:13333. doi:10.1038/ncomms13333',
  'van Houte S. et al. (2016) The diversity-generating benefits of a prokaryotic adaptive immune system. Nature 532:385. doi:10.1038/nature17436',
  'Meyer J. et al. (2016) Ecological speciation of bacteriophage lambda in allopatry and sympatry. Science 354:1301. doi:10.1126/science.aai8446',
  'Borin J. et al. (2021) Coevolutionary phage training leads to greater bacterial suppression and delays the evolution of phage resistance. PNAS 118:e2104592118. doi:10.1073/pnas.2104592118',
  'Phage papers and DOIs were found through PubMed.',
];
const TROPHIES = {
  first: ['First spark', 'Get a new gene from a copying mistake'],
  luca: ["Everyone's ancestor", 'Win The Great Swap'],
  story: ['Four billion years', 'Finish the whole story'],
  stars3: ['Thriving', 'Earn 3 stars in any era'],
  allstars: ['Dynasty', 'Earn 3 stars in every era'],
  noshare: ['Self-made', 'Win an era with neighbors without sharing once'],
  brink: ['Back from the brink', 'Win after dropping to 2 cells or fewer'],
  fixed: ['Everybody has it', 'Win with the gene in every single cell (20 or more)'],
  hard: ['Mass-extinction proof', 'Win any era on Extinction'],
  memory: ['Grudge holder', 'Learn to recognise a virus'],
  daily: ['Daily dose', 'Finish a daily challenge'],
  plan: ['Evolution on your side', "Find a treatment that resistance can't beat"],
  notes: ['Full notebook', 'Log all 8 phage discoveries and all 6 field notes'],
  curious: ['Microscope', 'Inspect 10 cells'],
  observer: ['Sharp eye', 'Study every label in 3 figures'],
};
