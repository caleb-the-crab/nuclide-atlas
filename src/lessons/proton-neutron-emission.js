import {equation,reference} from './format.js'

const limits='https://wikihost.frib.msu.edu/outreach/lib/exe/fetch.php?media=lego_chart_limits_of_stability.pdf&rev=1548272291#page=2'
const beryllium='https://arxiv.org/abs/0812.4065'
const oxygen='https://www.riken.jp/en/news_pubs/research_news/rr/8204/index.html'
const measurement='https://doi.org/10.1103/PhysRevLett.116.102503'
const potassium='https://arxiv.org/pdf/1905.08154#page=3'

const chart={layout:'chart',states:'ground',modes:['other'],branch:50,size:.7}

export const protonNeutronEmission={
  id:'proton-neutron-emission',title:'Proton and neutron emission',category:'Radioactive decay',
  description:'Lithium-5 and helium-5 each lose one particle. How can both become helium-4? Use the direction and length of a green arrow to work out what left.',
  view:{...chart,nucleus:'He-4'},
  passages:[
    {
      title:'Two ways to make helium-4',
      body:`<p>Find <strong>helium-4</strong> (He-4) on the Segrè chart. One square above it is <strong>lithium-5</strong> (Li-5). One square to the right of He-4 is <strong>helium-5</strong> (He-5). Each can become helium-4 by losing just one particle.</p>
        <p>The Atlas groups several kinds of decay under <strong>Other</strong> and colours their arrows green. To find out what left, let’s compare the counts at the two ends of each short arrow.</p>
        <ol>
          <li>Open <strong>Parent states</strong> in the He-4 record. On a small screen, tap the <strong>He-4</strong> button to open the record.</li>
          <li>Open the small chevrons beside <strong>Li-5</strong> and <strong>He-5</strong>. Look for the letters <strong>p</strong> and <strong>n</strong> on their own.</li>
          <li>Read each pair of counts from the starting nucleus, the <strong>parent</strong>, to the nucleus left behind, the <strong>daughter</strong>. <strong>Z</strong> counts protons and <strong>N</strong> counts neutrons. Choose <strong>Resume</strong> if the lesson has folded away.</li>
        </ol>`,
      question:'Which parent lost a proton? Which lost a neutron?'
    },
    {
      title:'One square down or one square left?',
      body:`<p><strong>Lithium-5 lost a proton.</strong> Read <strong>p</strong> as <strong>proton emission</strong>. The proton count falls from three to two. Both neutrons stay. Move one row down to He-4.</p>
        <p><strong>Helium-5 lost a neutron.</strong> Read <strong>n</strong> as <strong>neutron emission</strong>. The neutron count falls from three to two. Both protons stay. Move one column left to He-4.</p>
        <p>The proton count identifies the element. Losing a proton turned lithium into helium. Losing a neutron left us with a different <strong>isotope</strong> of helium. Isotopes of an element have the same number of protons but different numbers of neutrons.</p>
        <p>The number in each name is the <strong>mass number</strong>, <var>A</var>. It counts protons and neutrons together.</p>
        ${equation('A = Z + N','A equals Z plus N')}
        <p>Either way, one particle leaves and the total falls from five to four. Now look two rows above He-4. You’ll find <strong>beryllium-6</strong> (Be-6).</p>`,
      question:'Be-6 has four protons and two neutrons. What must leave to reach He-4? What label would you give that arrow?'
    },
    {
      title:'What does the 2 in 2p count?',
      body:`<p><strong>Two protons</strong> leave. Choose <strong>Restore example</strong> if you’ve moved away from He-4. Under <strong>Parent states</strong>, find <strong>Be-6</strong> and check the label <strong>2p</strong>.</p>
        <p>In ${reference(beryllium,'two-proton emission')}, the proton count falls by two. That takes us two rows down in the same column. Both neutrons stay in the helium nucleus.</p>
        ${equation('Be-6 → He-4 + 2p','Beryllium-six becomes helium-four and two protons')}
        <p>Why can the protons escape? It usually takes energy to pull particles out of a nucleus. Here, the helium nucleus and two free protons together have less mass than the original beryllium nucleus. The difference supplies energy for the products to move. We say Be-6 is ${reference(limits,'unbound')} with respect to two-proton emission.</p>
        <p>Try reading an arrow backwards. Suppose the daughter is <strong>oxygen-24</strong>, with eight protons and 16 neutrons. The label is <strong>2n</strong>, for <strong>two-neutron emission</strong>.</p>`,
      question:'Add back the two neutrons. What was the parent’s name, and where would you look for it on the chart?'
    },
    {
      title:'Two neighbours of oxygen-24',
      view:{...chart,nucleus:'O-24'},
      body:`<p>Look <strong>two columns to the right</strong> of O-24 for <strong>oxygen-26</strong>. Adding back two neutrons gives us 18. The eight protons still identify oxygen.</p>
        ${equation('8 + 18 = 26','Eight protons plus eighteen neutrons give a mass number of twenty-six')}
        <p>Follow the <strong>2n</strong> arrow two columns left to O-24. It passes <strong>O-25</strong>. Does O-26 stop there on the way? We can test that idea with the energy released in each decay.</p>
        <ol>
          <li>Open <strong>Parent states</strong> in the O-24 record. Find <strong>n</strong> beside O-25 and <strong>2n</strong> beside O-26.</li>
          <li>Open both chevrons. The number beside <strong>Q</strong> gives the energy released along the whole arrow in kiloelectronvolts (keV).</li>
        </ol>
        <p>Both parents here start in their lowest energy states, called their <strong>ground states</strong>.</p>`,
      question:'Which releases more energy on the way to O-24, the loss of one neutron from O-25 or two from O-26?'
    },
    {
      title:'Could oxygen-26 stop halfway?',
      body:`<p><strong>Oxygen-25 releases more.</strong> The Atlas gives about <strong>757 keV</strong> for its one-neutron decay. The entire ${reference(measurement,'two-neutron decay of oxygen-26')} releases just <strong>18 keV</strong>.</p>
        <p>Imagine O-26 losing one neutron to form O-25, then O-25 losing the second neutron. The energy released in the two steps would have to add up to 18 keV. If the second step releases 757 keV, what’s left for the first?</p>
        ${equation('18 − 757 = −739','Eighteen minus seven hundred fifty-seven equals negative seven hundred thirty-nine kiloelectronvolts')}
        <p>The minus sign means we’d have to <em>supply</em> about 739 keV to make O-25 and a free neutron. So ${reference(oxygen,'oxygen-26')} can release two neutrons even though it lacks the energy to release just one.</p>
        <p>So a cube between the ends of an arrow needn’t be a stop along the way. Let’s try a longer arrow. <strong>Potassium-31</strong> (K-31) has 19 protons and 12 neutrons. Its label is <strong>3p</strong>.</p>`,
      question:'How many protons and neutrons remain after three-proton emission? What mass number will you find at the arrowhead?'
    },
    {
      title:'Three arrows into sulfur',
      view:{...chart,nucleus:'S-28'},
      body:`<p>Subtract three protons from 19. That leaves <strong>16 protons</strong>, which identify sulfur, and all <strong>12 neutrons</strong>. Together they make <strong>sulfur-28</strong> (S-28).</p>
        ${equation('K-31 → S-28 + 3p','Potassium-thirty-one becomes sulfur-twenty-eight and three protons')}
        <p>Open <strong>Parent states</strong> in the S-28 record. Work upwards from sulfur, adding back one proton at a time.</p>
        <ul>
          <li>One row up, <strong>chlorine-29</strong> (Cl-29) has 17 protons. Its arrow reads <strong>p</strong>.</li>
          <li>Two rows up, <strong>argon-30</strong> (Ar-30) has 18 protons. Its arrow reads <strong>2p</strong>.</li>
          <li>Three rows up, <strong>potassium-31</strong> (K-31) has 19 protons. Its arrow reads <strong>3p</strong>.</li>
        </ul>
        <p>Read each arrow towards sulfur again. The letter tells you which particle left. The number tells you how many left in all. With no number, count one. Each proton takes you one row down and each neutron takes you one column left. Either way, subtract one from the mass number for each particle that leaves.</p>
        <p>Check the whole label first. In <strong>β−n</strong>, for instance, a neutron turns into a proton by beta minus decay before a neutron leaves. That first change takes you to a different row.</p>`,
      prompt:'Compare the p, 2p and 3p rows under Parent states for S-28. Which count stays at 12 in all three?'
    }
  ],
  beyond:`<p>Did all three protons leave K-31 at once? Open the chevrons beside K-31 and Ar-30. Both say <strong>Q unknown</strong>, so we can’t repeat the oxygen calculation with the Atlas data. What else could we measure?</p>
    <p>Researchers tracked the directions of three protons and a sulfur-28 nucleus from the same decay. Look at ${reference(potassium,'Figure 2(i) on page 3 of their report')}. The solid curve shows what they expected for a first proton leaving K-31 to form argon-30. The dotted curve shows the contribution from the two protons that Ar-30 would then release.</p>
    <p>The measurements support that proposed route for the lowest energy state of K-31. The <strong>3p</strong> arrow gives us the total. The directions of the particles give us a clue to the order in which they left.</p>`,
  reading:[
    {url:limits,title:'Limits of stability on the chart of nuclides',source:'Michigan State University',level:'Introduction · PDF'},
    {url:oxygen,title:'Measuring an overweight nucleus',source:'RIKEN',level:'Research news'},
    {url:beryllium,title:'Three-body decay of beryllium-6',source:'Grigorenko and colleagues',level:'Research paper · Preprint'},
    {url:measurement,title:'Oxygen-26, a barely unbound nucleus',source:'Kondo and colleagues',level:'Physical Review Letters'},
    {url:potassium,title:'Observing potassium-31 through its three-proton decay',source:'Kostyleva and colleagues',level:'Research paper · PDF'}
  ]
}
