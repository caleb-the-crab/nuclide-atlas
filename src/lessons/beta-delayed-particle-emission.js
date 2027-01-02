import {equation,reference} from './format.js'

const neutrons='https://www-nds.iaea.org/publications/indc/indc-nds-0599.pdf#page=8'
const protons='https://nucleardata.berkeley.edu/research/betap.html'
const oxygen='https://www.nndc.bnl.gov/ensnds/17/O/adopted.pdf'
const nitrogen='https://www.nndc.bnl.gov/ensnds/17/O/beta_decay.pdf#page=3'
const neon='https://www.nndc.bnl.gov/ensnds/17/F/ec_decay.pdf'
const sodium='https://arxiv.org/abs/1304.2589'
const magnesium='https://arxiv.org/abs/1506.03915'
const aluminium='https://arxiv.org/abs/nucl-ex/0608001'
const lithium='https://arxiv.org/pdf/1906.04699#page=3'

const chart={layout:'chart',states:'ground',modes:['other'],size:.7}

export const betaDelayedParticleEmission={
  id:'beta-delayed-particle-emission',title:'Beta-delayed particle emission',category:'Radioactive decay',
  description:'One neutron escapes. Why does the neutron count fall by two? Follow the green arrows from nitrogen-17 and neon-17 to oxygen-16.',
  view:{...chart,nucleus:'N-17',modes:['beta-minus','other'],from:'1s',branch:1},
  passages:[
    {
      title:'One n, two fewer neutrons',
      body:`<p>Find <strong>nitrogen-17</strong> (N-17) on the Segrè chart. Trace the blue arrow to <strong>oxygen-17</strong> (O-17). Now start again at nitrogen and trace the green arrow. Its tip lands one square further left, at <strong>oxygen-16</strong> (O-16).</p>
        <p>Both labels start with <strong>β−</strong>, for beta minus decay. The green one has an extra letter. It reads <strong>β−n</strong>.</p>
        <ol>
          <li>Under <strong>Decay branches</strong>, open the small chevrons beside O-17 and O-16. On a small screen, tap the <strong>N-17</strong> button to open the record.</li>
          <li>Compare the counts. <strong>Z</strong> counts protons and <strong>N</strong> counts neutrons. Read each change from nitrogen to oxygen. Choose <strong>Resume</strong> to return to the lesson.</li>
        </ol>
        <p>On the green arrow, the neutron count falls from <strong>10 to 8</strong>. The little <strong>n</strong> tells us that one neutron escaped.</p>`,
      question:'Look at the change in the proton count. What happened to the other neutron?'
    },
    {
      title:'One changes and one leaves',
      body:`<p><strong>One neutron became a proton.</strong> That explains why both arrows take us from seven protons to eight. Eight protons identify oxygen.</p>
        <p><strong>Read β− first.</strong> As the neutron changes into a proton, an electron and an electron antineutrino leave the nucleus. Move one row up and one column left. We now have eight protons and nine neutrons. The <strong>mass number</strong>, the total of the two counts, is still 17.</p>
        ${equation('7 + 10 = 8 + 9 = 17','Seven protons and ten neutrons become eight protons and nine neutrons, still seventeen in all')}
        <p><strong>Now read n.</strong> A neutron leaves the oxygen nucleus. Move one more column left. Eight protons and eight neutrons remain. Only this step lowers the mass number.</p>
        ${equation('8 + 8 = 16','Eight protons plus eight neutrons give a mass number of sixteen')}
        <p>When a beta decay leads to the release of a particle like this neutron, we call it <strong>beta-delayed particle emission</strong>. The Atlas draws both steps as one green arrow under <strong>Other</strong>.</p>
        <p>Try selecting <strong>O-17</strong> at the tip of the blue arrow. Its record says <strong>Classified as stable</strong>.</p>`,
      question:'If oxygen-17 is stable, how can it give up a neutron on the way to oxygen-16?'
    },
    {
      title:'How much energy frees a neutron?',
      body:`<p>Oxygen-17 is stable in its lowest energy state, the <strong>ground state</strong>. Beta decay can leave the same eight protons and nine neutrons with extra energy, in an <strong>excited state</strong>. The green arrow passes through such a state. It lasts too briefly to have its own cube here.</p>
        <p>Choose <strong>Restore example</strong> to return to N-17. Open both chevrons again. <strong>Q</strong> gives the energy available to share along the whole arrow, in megaelectronvolts (MeV).</p>
        <ul>
          <li>Ending with O-17 in its ground state gives about <strong>8.679 MeV</strong>.</li>
          <li>Ending with O-16 and a free neutron gives about <strong>4.536 MeV</strong>.</li>
        </ul>
        <p>Both paths start at N-17. The difference tells us how much energy it costs to separate a neutron from O-17.</p>
        ${equation('8.679 − 4.536 = 4.143 MeV','Eight point six seven nine minus four point five three six equals four point one four three megaelectronvolts')}
        <p>We call this the ${reference(oxygen,'neutron separation energy')}. What matters now is how much energy stays in O-17 after the electron and antineutrino leave. Two of the ${reference(nitrogen,'levels reached in O-17')} lie about <strong>0.87 MeV</strong> and <strong>5.38 MeV</strong> above the ground state.</p>`,
      question:'Which of those two levels has enough energy to release a neutron?'
    },
    {
      title:'Where does the delay come in?',
      body:`<p>The <strong>5.38 MeV</strong> level is above the 4.143 MeV threshold. A neutron can escape. At <strong>0.87 MeV</strong>, the nucleus can shed its extra energy as a gamma ray, a packet of light, and stay oxygen-17.</p>
        <p>Look at the <strong>4.173 seconds</strong> beside <strong>Half-life</strong> in the N-17 record. Start with a large group of nitrogen-17 nuclei. After that long, about half will have undergone beta decay.</p>
        <p>That wait for the parent to decay gives ${reference(neutrons,'beta-delayed neutron emission')} its name. Once the excited oxygen nucleus forms, the neutron can come out almost immediately.</p>
        <p>The 1% cutoff hides the rarest arrow on the chart, but <strong>Decay branches</strong> still lists all three. If every decay starts with β−, why does the plain <strong>β−</strong> row say <strong>≈4.9%</strong>?</p>
        <p>The 100% includes every beta decay. The neutron share is <strong>95.1 ± 0.7%</strong> and the alpha share is <strong>0.0025 ± 0.0004%</strong>. Subtract the two central values to count each decay once. About 4.9% end at O-17. More digits would suggest more precision than we have.</p>
        <p>Now swap the starting counts. <strong>Neon-17</strong> (Ne-17) has <strong>ten protons and seven neutrons</strong>. This time a proton turns into a neutron. That gives us nine protons and eight neutrons.</p>`,
      question:'Which particle must leave next to reach oxygen-16, with eight protons and eight neutrons?'
    },
    {
      title:'Two green arrows into oxygen',
      view:{...chart,nucleus:'O-16',branch:50},
      body:`<p><strong>A proton</strong> must leave. Open <strong>Parent states</strong> in the O-16 record. This view highlights the two green arrows with shares above 50%. Compare <strong>β−n</strong> beside N-17 with <strong>EC/β+p</strong> beside Ne-17.</p>
        <p><strong>EC/β+</strong> groups two ways for a proton to become a neutron. The nucleus can capture an atomic electron (EC) or emit a positron (β+). Both routes release an electron neutrino. Move one row down and one column right from Ne-17 to reach ${reference(neon,'excited fluorine-17')}.</p>
        <p>The final <strong>p</strong> stands for the proton that escapes from fluorine. Move one more row down to O-16. This is ${reference(protons,'beta-delayed proton emission')}.</p>
        <p>Open both chevrons. For N-17, the <em>neutron</em> count falls from ten to eight. For Ne-17, the <em>proton</em> count falls from ten to eight. In each case one particle changes identity and one escapes. Both mass numbers fall by just one.</p>
        <p>You can use this pair as a guide elsewhere on the chart. Look for <strong>β−n</strong> among neutron-rich nuclei and <strong>EC/β+p</strong> among proton-rich nuclei.</p>`,
      question:'Use the central value of 94.4% for Ne-17. In 1,000 Ne-17 decays, how many protons would you expect from this branch? Can you also count the positrons?'
    },
    {
      title:'Counting protons and positrons',
      view:{...chart,nucleus:'O-16'},
      body:`<p>We’d expect about <strong>944 protons</strong>. Each decay on the <strong>94.4 ± 2.9%</strong> branch releases one proton. Only the β+ route also releases a positron. We’d need a separate percentage for that route to count the positrons.</p>
        <p>Compare the <strong>95.1 ± 0.7%</strong> beside N-17. We’d expect about 951 free neutrons from a separate group of 1,000 nitrogen-17 decays. Each percentage belongs to the parent on its own row.</p>
        <p>This view brings two more green arrows into O-16. Under <strong>Parent states</strong>, find <strong>sodium-20</strong> (Na-20) and <strong>magnesium-21</strong> (Mg-21). Both labels end in <strong>α</strong>. An alpha particle carries two protons and two neutrons together.</p>
        <p>Try reading the <strong>EC/β+α</strong> arrow from sodium backwards. Start with the eight protons and eight neutrons in O-16.</p>`,
      question:'Put the alpha particle back. How many protons and neutrons did the nucleus have just after the beta step?'
    },
    {
      title:'Putting the alpha particle back',
      body:`<p>Adding two of each gives <strong>ten protons and ten neutrons</strong>. That’s <strong>neon-20</strong> (Ne-20).</p>
        <p>Now go forwards from <strong>Na-20</strong>. One of its 11 protons turns into a neutron. That gives us the ten of each we just found. Along this branch, ${reference(sodium,'excited neon-20 releases an alpha particle')}, leaving oxygen-16.</p>
        <p>The label beside <strong>Mg-21</strong> reads <strong>EC/β+pα</strong>. Can you account for the extra <strong>p</strong>? Magnesium starts with 12 protons and nine neutrons. After the beta step we have 11 protons and ten neutrons. To get down to eight of each, we need to take away three protons and two neutrons.</p>
        <p>A ${reference(magnesium,'proton and an alpha particle')} carry away exactly those five. Check the mass numbers.</p>
        ${equation('21 − 1 − 4 = 16','Twenty-one minus one for the proton and four for the alpha particle leaves sixteen')}
        <p>Mg-21 also has an <strong>EC/β+p</strong> branch. Start again with the 11 protons and ten neutrons after the beta step.</p>`,
      question:'If only a proton leaves after that step, which nucleus remains?'
    },
    {
      title:'Three ways to make neon-20',
      view:{...chart,nucleus:'Ne-20',modes:['ec-beta-plus','other'],branch:1},
      body:`<p>That leaves <strong>neon-20</strong>. Open <strong>Parent states</strong> and compare three arrows into Ne-20. All three parents start with nine neutrons. Each gains one neutron in the beta step.</p>
        <ul>
          <li><strong>Na-20 · EC / β+</strong>. One proton changes into a neutron. The proton count falls from 11 to 10.</li>
          <li><strong>Mg-21 · EC/β+p</strong>. One proton changes and one leaves. The count falls from 12 to 10.</li>
          <li><strong>Al-22 · EC/β+2p</strong>. One proton changes and ${reference(aluminium,'two protons leave')}. The count falls from 13 to 10.</li>
        </ul>
        <p>The <strong>2</strong> counts the protons that escape. The mass number falls by two even though the proton count falls by three.</p>
        <p>Try that distinction on the neutron side. <strong>Lithium-11</strong> (Li-11) starts with three protons and eight neutrons. Its label is <strong>β−2n</strong>.</p>`,
      question:'How many neutrons change into protons? How many escape? What counts do you expect at the arrowhead?'
    },
    {
      title:'Two neutrons in one decay',
      view:{...chart,nucleus:'Li-11',from:'1ms',branch:4},
      body:`<p><strong>One neutron changes into a proton.</strong> That gives us four protons and seven neutrons. <strong>Two neutrons escape.</strong> Four protons and five neutrons remain, making <strong>beryllium-9</strong> (Be-9).</p>
        <p>Under <strong>Decay branches</strong>, compare the two green arrows highlighted here. Each takes us up one row from lithium to beryllium.</p>
        <ul>
          <li><strong>β−n</strong> takes us two columns left to <strong>Be-10</strong>. One neutron changes and one leaves.</li>
          <li><strong>β−2n</strong> takes us three columns left to <strong>Be-9</strong>. One neutron changes and two leave.</li>
        </ul>
        <p>Find <strong>β−3n</strong> to <strong>Be-8</strong> in the record too. Its share falls below the 4% cutoff for this view. Each extra neutron takes us one column further left.</p>
        <p>Find <strong>4.1 ± 0.4%</strong> beside Be-9. The cutoff uses 4.1%, even though the uncertainty extends below 4%. Use that central value for your prediction.</p>`,
      question:'In 1,000 Li-11 decays, how many Be-9 nuclei would you expect from the β−2n branch? How many free neutrons from that branch alone?'
    },
    {
      title:'What would a detector count?',
      body:`<p>We’d expect about <strong>41 beryllium-9 nuclei</strong>. Each of those 41 decays also sends out two neutrons.</p>
        ${equation('41 × 2 = 82','Forty-one decays times two neutrons per decay gives eighty-two neutrons')}
        <p>That’s about <strong>82 free neutrons</strong> from the β−2n branch. For comparison, the <strong>86.3 ± 0.9%</strong> beside β−n gives about 863 decays and 863 free neutrons from that branch in the same sample.</p>
        <p>Think back to nitrogen-17. A change of two in the neutron count there meant one neutron had escaped. Here the <strong>2n</strong> tells us directly that two escaped. To find out whether they left together, we need more than the label.</p>
        <p>For another puzzle, open the information button beside <strong>β−d</strong> in the Li-11 record. That arrow also ends at mass number nine. See if you can explain why it stays on the lithium row.</p>`,
      prompt:'Compare the β−n and β−2n arrows from Li-11. For each, count the neutrons that escaped and the columns you moved.'
    }
  ],
  beyond:`<p>Try <strong>B-14</strong>. The asterisk beside β− tells us what the calculation leaves out. We subtract the observed neutron branch, but the calculation assumes the unobserved two-neutron route contributes nothing. Look for it in <strong>Possible decay modes</strong>.</p>
    <p>Suppose two detectors give a signal after a single beta decay. Did two neutrons arrive? One neutron can hit the first detector, scatter and hit the second. Researchers call this <strong>cross-talk</strong>.</p>
    <p>In an experiment at CERN, researchers tested their method with <strong>lithium-9</strong>. Its β−n branch releases just one neutron. Two hits from that neutron showed the team what to look for when filtering the Li-11 signals.</p>
    <p>Compare the upper right and lower left panels of ${reference(lithium,'Figure 1 on page 3')}, before and after filtering. More pairs survived than cross-talk alone could explain. Look for a peak near <strong>79 nanoseconds</strong> in the lower left panel.</p>
    <p>That’s the time it took the faster neutron to reach a detector. The distance was fixed, so a peak in flight time means many neutrons came out with much the same energy. That’s a clue that they came from a particular step between two energy levels. The team found evidence that in some decays the neutrons left one after the other. The rest of the data left both possibilities open.</p>`,
  reading:[
    {url:neutrons,title:'Why delayed neutrons follow the parent’s half-life',source:'International Atomic Energy Agency',level:'Introduction · PDF'},
    {url:protons,title:'Beta-delayed proton and alpha emission',source:'University of California, Berkeley',level:'Overview'},
    {url:nitrogen,title:'Nitrogen-17 decay and the levels of oxygen-17',source:'National Nuclear Data Center',level:'Technical reference · PDF'},
    {url:neon,title:'Neon-17 decay through fluorine-17',source:'National Nuclear Data Center',level:'Technical reference · PDF'},
    {url:lithium,title:'How to tell two neutrons from two hits',source:'Delaunay and colleagues',level:'Research paper · PDF'}
  ]
}
