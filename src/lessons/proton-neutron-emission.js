import {equation,reference} from './format.js'

const limits='https://wikihost.frib.msu.edu/outreach/lib/exe/fetch.php?media=lego_chart_limits_of_stability.pdf&rev=1548272291#page=2'
const beryllium='https://arxiv.org/abs/0812.4065'
const oxygen='https://www.riken.jp/en/news_pubs/research_news/rr/8204/index.html'
const measurement='https://doi.org/10.1103/PhysRevLett.116.102503'
const potassium='https://arxiv.org/pdf/1905.08154#page=3'
const aluminum='https://arxiv.org/abs/2412.08245'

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
        <p>The arrow crosses O-25’s square without the nucleus ever becoming O-25 in its ground state. What can we tell from a longer arrow? <strong>Aluminum-20</strong> (Al-20) has 13 protons and seven neutrons. Its label is <strong>3p</strong>.</p>`,
      question:'How many protons and neutrons remain after three-proton emission? What mass number will you find at the arrowhead?'
    },
    {
      title:'Three arrows into neon',
      view:{...chart,nucleus:'Ne-17'},
      body:`<p>Subtract three protons from 13. That leaves <strong>ten protons</strong>, which identify neon, and all <strong>seven neutrons</strong>. Together they make <strong>neon-17</strong> (Ne-17).</p>
        ${equation('Al-20 → Ne-17 + 3p','Aluminum-twenty becomes neon-seventeen and three protons')}
        <p>Open <strong>Parent states</strong> in the Ne-17 record. Work upwards from neon, adding back one proton at a time.</p>
        <ul>
          <li>One row up, <strong>sodium-18</strong> (Na-18) has 11 protons. Its arrow reads <strong>p</strong>.</li>
          <li>Two rows up, <strong>magnesium-19</strong> (Mg-19) has 12 protons. Its arrow reads <strong>2p</strong>.</li>
          <li>Three rows up, <strong>aluminum-20</strong> (Al-20) has 13 protons. Its arrow reads <strong>3p</strong>.</li>
        </ul>
        <p>Open the Al-20 chevron. The <strong>≈</strong> in <strong>≈100%</strong> marks an approximate share. Why is the arrow dashed? The row says <strong>Energy release unavailable</strong>. The mass of Al-20 is an estimate, so the Atlas doesn’t calculate Q for this decay. A missing Q can accompany an observed decay. Compare H-6 later. Its possible neutron emissions have no arrows because NUBASE reports no observation of those modes.</p>
        <p>Read just the three arrows pointing <em>into</em> neon. The number before p counts all the protons that left. With no number, count one. The <strong>3p</strong> label alone can’t tell us whether the three left together.</p>
        <p>Under <strong>Decay branches</strong>, find the green arrow pointing <em>out of</em> Ne-17 marked <strong>EC/β+p</strong>. Here a proton changes into a neutron before a proton escapes. Always read the whole label.</p>
        <p><strong>Potassium-31</strong> (K-31) starts with 19 protons and 12 neutrons. It loses three protons too. This time the Atlas draws <em>two</em> arrows.</p>`,
      question:'The first arrow from K-31 reads p. Which nucleus does it reach, and how many protons must the second arrow carry away?'
    },
    {
      title:'A stop on the way to sulfur',
      view:{...chart,nucleus:'K-31'},
      body:`<p>One proton leaves first. That takes us to <strong>argon-30</strong> (Ar-30), with 18 protons. The second arrow must carry away the other <strong>two</strong>. Its label is <strong>2p</strong> and it ends at <strong>sulfur-28</strong> (S-28), with 16 protons.</p>
        ${equation('K-31 → Ar-30 + p','Potassium-thirty-one becomes argon-thirty and one proton')}
        ${equation('Ar-30 → S-28 + 2p','Argon-thirty becomes sulfur-twenty-eight and two protons')}
        <p>Add the two arrows together. One proton and two more make three, and all 12 neutrons stay throughout.</p>
        <ol>
          <li>Under <strong>Decay branches</strong> in the K-31 record, open the chevron beside <strong>Ar-30</strong>. As for Al-20, the parent mass is an estimate. The Atlas shows <strong>Energy release unavailable</strong> for this step.</li>
          <li>Select <strong>Ar-30</strong> and open the chevron beside <strong>S-28</strong>. Here the Atlas has the masses it needs. The second step alone releases about <strong>2.42 MeV</strong>. One megaelectronvolt (MeV) is 1,000 keV.</li>
        </ol>
        <p>NUBASE2020 listed the whole journey from K-31 to S-28 as <strong>3p</strong>. NUBASE2026 includes the stop at Ar-30. Both descriptions give the same final products, but only the second lets us read the order from the chart.</p>`,
      prompt:'Compare the p arrow from K-31 with the 2p arrow from Ar-30. Which count stays at 12 all the way to S-28?'
    }
  ],
  beyond:`<p>Ar-30 has a half-life of less than 10 picoseconds, or ten trillionths of a second. How can we tell it formed at all? Researchers tracked the directions of three protons and a sulfur-28 nucleus from the same K-31 decay. Look at ${reference(potassium,'Figure 2(i) on page 3 of their report')}. The solid curve shows what they expected for a first proton leaving K-31 to form argon-30. The dotted curve shows the contribution from the two protons that Ar-30 would then release.</p>
    <p>The pattern supports the two steps we traced from potassium-31. The paper quotes 2.45 MeV for the argon-30 step, with an uncertainty of 0.15 MeV. The Atlas value of 2.42 MeV falls within that range.</p>
    <p>What about Al-20? Its single <strong>3p</strong> arrow gives us only the total. The team that ${reference(aluminum,'first observed aluminum-20')} compared directions in the same way. They found evidence that the ground state emits one proton to form <strong>magnesium-19</strong>. Remember the <strong>2p</strong> arrow from Mg-19 into Ne-17? That’s the second step. The single Al-20 arrow includes both.</p>`,
  reading:[
    {url:limits,title:'Limits of stability on the chart of nuclides',source:'Michigan State University',level:'Introduction · PDF'},
    {url:oxygen,title:'Measuring an overweight nucleus',source:'RIKEN',level:'Research news'},
    {url:beryllium,title:'Three-body decay of beryllium-6',source:'Grigorenko and colleagues',level:'Research paper · Preprint'},
    {url:measurement,title:'Oxygen-26, a barely unbound nucleus',source:'Kondo and colleagues',level:'Physical Review Letters'},
    {url:potassium,title:'Observing potassium-31 through its three-proton decay',source:'Kostyleva and colleagues',level:'Research paper · PDF'},
    {url:aluminum,title:'Three protons from aluminum-20',source:'Xu and colleagues',level:'Research paper · Preprint'}
  ]
}
