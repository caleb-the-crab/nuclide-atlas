import {equation,reference} from './format.js'

const glossary='https://www.nndc.bnl.gov/nudat3/guide/glossary.html'
const gamma='https://www2.lbl.gov/LBL-Programs/nsd/education/ABC/wallchart/chapters/03/3.html'
const conversion='https://www.nndc.bnl.gov/nudat3/guide/gammaemission.html'
const technetium='https://www.nndc.bnl.gov/ensnds/99/Tc/99tc_it_decay_6.0072_h.pdf'
const hafnium='https://www.nndc.bnl.gov/nudat3/?n=106&z=72'

export const isomericTransition={
  id:'isomeric-transition',title:'Isomeric transition',category:'Radioactive decay',
  description:'How can technetium-99 decay and still be technetium-99? Follow the turquoise IT arrow and find out where the energy goes.',
  view:{nucleus:'Tc-99m',layout:'chart',states:'all',modes:['it'],size:.7},
  passages:[
    {
      title:'What changed when the m disappeared?',
      body:`<p>Look at the turquoise arrow that starts at <strong>Tc-99m</strong>. Its tip points to <strong>Tc-99</strong>. Both labels stand for technetium-99. Only the little <strong>m</strong> has disappeared.</p>
        <p>In the record for Tc-99m, the Atlas calls this path <strong>IT</strong>, short for <strong>isomeric transition</strong>. In this kind of decay a nucleus gives up some of its stored energy. Let’s check what happens to the particles inside it.</p>
        <ol>
          <li>Find <strong>Protons · Z</strong> and <strong>Neutrons · N</strong> in the record. On a small screen, tap the <strong>Tc-99m</strong> button to open it.</li>
          <li>Under <strong>Decay branches</strong>, select the destination <strong>Tc-99</strong> beside IT. Read the same two numbers again. If the lesson has folded away, choose <strong>Resume</strong>.</li>
        </ol>
        <p>This chart view shows only IT arrows. The record still lists the other ways the nucleus can decay.</p>`,
      question:'How many protons and neutrons did you find at each end of the IT arrow?'
    },
    {
      title:'Two states of the same isotope',
      body:`<p>The nucleus has <strong>43 protons and 56 neutrons</strong> both before and after the decay. The 43 protons identify the element as technetium. The total number of protons and neutrons gives the <strong>mass number</strong>, <var>A</var>.</p>
        ${equation('43 + 56 = 99','Forty-three protons plus fifty-six neutrons give a mass number of ninety-nine')}
        <p>Together, those counts identify the <strong>isotope</strong>, technetium-99. The Segrè chart uses the proton count to pick a row and the neutron count to pick a column. That puts both cubes in the same square. Drag to rotate the chart and you can see how the cubes sit one behind the other in a stack.</p>
        <p>The protons and neutrons can arrange themselves in different ways. Each arrangement has a particular energy. We call the lowest energy state the <strong>ground state</strong>. Any state with more energy is an <strong>excited state</strong>.</p>
        <p>Open <strong>Compare states</strong> in either technetium record. The row marked <strong>g</strong> is the ground state, Tc-99. The row marked <strong>m</strong> is the excited state we started with, Tc-99m. The <strong>keV</strong> column measures extra energy above the ground state in kiloelectronvolts.</p>`,
      question:'Why does the g row show zero? How much extra energy does the m row show?'
    },
    {
      title:'What the m tells us',
      body:`<p>We measure from the ground state, so its <strong>extra</strong> energy is zero. Tc-99m has <strong>142.6836 keV</strong> more energy than Tc-99. The Atlas calls this difference the <strong>excitation</strong> of Tc-99m.</p>
        <p>Most excited nuclear states last only a tiny fraction of a second. Sometimes a nucleus can stay excited long enough for us to follow its decay separately. We call such a state a ${reference(glossary,'nuclear isomer')}. The <strong>m</strong> stands for <strong>metastable</strong>, a word for this unusually long wait.</p>
        <p>Compare the <strong>Half-life</strong> entries. A half-life is the time it takes for about half of a large group of nuclei in a particular state to decay. We can’t predict when any one nucleus will decay.</p>
        <p>The ground-state row reads <strong>211.5 kyr</strong>. One kyr means a thousand years, so the half-life is about <strong>211,500 years</strong>. The main record adds the uncertainty of 1,100 years. Even at its lowest energy, technetium-99 can still decay by changing into another element.</p>
        <p>For Tc-99m the table gives <strong>6.0066 h</strong>, about <strong>six hours</strong>. Imagine starting with 1,000 nuclei in this excited state and adding no more. After six hours, about 500 will still be Tc-99m.</p>`,
      question:'After a second six-hour period, about how many of the original 1,000 nuclei will still be Tc-99m?'
    },
    {
      title:'How does the energy leave?',
      body:`<p>About <strong>250</strong>. During the second six hours, roughly half of the 500 remaining isomers decay. Almost all of those decays take the IT path to Tc-99.</p>
        <p>Choose <strong>Restore example</strong> to return to Tc-99m. Under <strong>Decay branches</strong>, open the small chevron beside the IT branch. The <strong>Energy drop</strong> is the full 142.6836 keV because this path ends at the ground state.</p>
        <p>To see how the nucleus can release energy, consider a single step from one energy level to another.</p>
        <p>In ${reference(gamma,'gamma emission')}, the nucleus sends out a <strong>photon</strong>, a packet of light called a gamma ray (γ). The photon carries almost all the energy of that step. The nucleus recoils slightly, taking a little energy too.</p>
        <p>In ${reference(conversion,'internal conversion')}, the nucleus transfers energy directly to an electron already bound to the atom. Part of the energy frees the electron. Most of the rest goes into the electron’s motion as it flies away. We call that escaping electron a <strong>conversion electron</strong>.</p>`,
      question:'An electron leaves the atom. Is that enough evidence to say the nucleus underwent beta minus decay?'
    },
    {
      title:'Two ways an electron can come out',
      view:{nucleus:'Tc-99m',layout:'chart',states:'all',modes:['beta-minus','it'],size:.7},
      body:`<p>No. To tell these two processes apart, check the <strong>proton count</strong> after the decay.</p>
        <p>This view adds the blue beta minus (β−) arrows. The one pointing <em>into</em> Tc-99m shows how the isomer can form. When molybdenum-99 (Mo-99) decays, it often leaves technetium-99 in this excited state.</p>
        <p>Now compare the two arrows pointing <em>out of</em> Tc-99m. Each possible path is called a <strong>branch</strong>. Open the chevron beside each branch to check the counts.</p>
        <p><strong>IT to Tc-99.</strong> When internal conversion occurs, the nucleus gives energy to an electron already bound to the atom. Losing that electron changes the atom’s electric charge. The nucleus still has 43 protons and 56 neutrons.</p>
        <p><strong>β− to Ru-99.</strong> A neutron turns into a proton. The decay creates a new electron and an electron antineutrino, which both leave the nucleus. With 44 protons and 55 neutrons, the nucleus now belongs to a different element, ruthenium.</p>
        <p>The IT share is <strong>99.9963%</strong>. The rare β− branch to ruthenium-99 accounts for <strong>0.0037 ± 0.0006%</strong>. That works out to about 37 in a million decays, with an uncertainty of 6 per million in the expected share.</p>`,
      question:'Can a nucleus that took the IT path to Tc-99 still reach Ru-99? Which arrow would it follow next?'
    },
    {
      title:'One arrow can include two steps',
      body:`<p>Yes. Follow <strong>Tc-99m → Tc-99</strong> by IT, then <strong>Tc-99 → Ru-99</strong> by β−. The second decay can come much later. Its half-life is the 211,500 years we saw for the ground state.</p>
        <p>Now look more closely at just the first arrow. The full energy drop is about <strong>142.68 keV</strong>. Yet the gamma ray most often seen from Tc-99m carries about <strong>140.51 keV</strong>. Where did the other 2.17 keV go?</p>
        <p>The ${reference(technetium,'technetium-99 decay diagram')} on page 4 shows three horizontal lines. Each line stands for an energy level. The Atlas uses a half-life cutoff of 100 nanoseconds for isomers. The short-lived state on the middle line has no cube of its own. The nucleus usually passes through it in a quick sequence of two steps called a <strong>cascade</strong>.</p>
        <ol>
          <li>First the nucleus drops by <strong>2.17 keV</strong>. It almost always transfers this energy to an atomic electron by internal conversion. The nucleus still has 140.51 keV of excitation.</li>
          <li>Then it releases the remaining <strong>140.51 keV</strong> to reach the ground state. This step usually emits the familiar gamma ray. Internal conversion is possible here too.</li>
        </ol>
        <p>Adding the two drops accounts for the whole arrow, using rounded energies in keV.</p>
        ${equation('2.17 + 140.51 = 142.68','Two point one seven plus one hundred forty point five one equals one hundred forty-two point six eight kiloelectronvolts')}`,
      question:'If the second step also ejects an electron, how many 140.51 keV gamma rays does that nucleus emit in this cascade?'
    },
    {
      title:'Why the long wait in Tc-99m?',
      body:`<p><strong>None.</strong> In that case the electron takes the energy directly from the nucleus. The nucleus reaches the same ground state either way. An IT percentage tells us how often nuclei follow a path. Counting photons answers a different question.</p>
        <p>Why does the nucleus spend so long in the isomer and so little time at the next level? One clue is <strong>spin</strong>, the angular momentum of the nucleus. In <strong>Compare states</strong>, spin is the number in the <strong>Jπ</strong> column. The sign beside it describes another property called parity.</p>
        <p>A nucleus can exchange angular momentum as well as energy with the photon or electron. A ${reference(conversion,'large change in spin')} generally makes a step less likely to happen in any given second.</p>
        <p>Tc-99m starts with spin <strong>1/2</strong>. The short-lived level in the diagram has spin <strong>7/2</strong>. The difference is 3. That first step has a large spin change and very little energy to release. Both help explain the long wait.</p>
        <p>On the next step, the spin changes from <strong>7/2</strong> to <strong>9/2</strong>, a difference of just 1. The nucleus reaches the ground state very quickly once it gets to that middle level.</p>`,
      question:'Tc-99m reached the ground state in one Atlas arrow. Could an IT arrow end at another isomer?'
    },
    {
      title:'An isomer leads to another isomer',
      view:{nucleus:'Hf-178m2',layout:'chart',states:'all',modes:['it'],colour:'index',size:.7},
      body:`<p>Yes. Look at the stack for <strong>hafnium-178</strong>. Here the Atlas gives two excited states on the same path their own cubes. The labels <strong>m</strong> and <strong>m2</strong> distinguish the first and second isomers. The 2 belongs to the state label. The mass number stays at 178.</p>
        <p>Start at <strong>Hf-178m2</strong>. Open the chevron beside <strong>Hf-178m</strong>. The Atlas uses the ENDF/B-VIII.0 decay data to identify this stop. The ≈ in <strong>≈100%</strong> marks an approximate share based on this assignment.</p>
        <p>Select Hf-178m and open <strong>Compare states</strong> to check the half-lives. The starting state has a half-life of 31 ± 1 years. The isomer you’ve reached has a half-life of just 4.0 ± 0.2 seconds. Its own IT arrow leads to the ground state, <strong>Hf-178</strong>.</p>
        <p>Use the <strong>keV</strong> column to work out how much energy the first arrow releases. Hf-178m2 starts with 2446.09 keV of excitation. Hf-178m still has 1147.416 keV left. Subtract the energy left at the end from the energy at the start.</p>`,
      question:'How much energy does Hf-178m2 release on the way to Hf-178m? How much is left for the second arrow?'
    },
    {
      title:'Reading a whole IT path',
      body:`<p>The first arrow releases about <strong>1299 keV</strong>. Here is the subtraction using the values in the Atlas, all in keV.</p>
        ${equation('2446.09 − 1147.416 = 1298.674','Two thousand four hundred forty-six point zero nine minus one thousand one hundred forty-seven point four one six equals one thousand two hundred ninety-eight point six seven four kiloelectronvolts')}
        <p>The second arrow releases the remaining <strong>1147.416 keV</strong>. Together the two drops account for all 2446.09 keV of excitation. Use <strong>Restore example</strong> and open the branch details at each step to check your result.</p>
        <p>The three cubes on this path are equally spaced because the chart uses the order of the state labels (g, m, m2) for depth. The actual energy drops differ. Use <strong>Compare states</strong> to read the energies and half-lives.</p>
        <p>At every stop on this path, you’ll find <strong>72 protons and 106 neutrons</strong>. The same rule works for any IT arrow. The nucleus loses energy while keeping its proton count, neutron count and mass number.</p>
        <p>Try one last prediction. Select <strong>m3</strong> under <strong>States</strong>. Its record says <strong>Final energy state unknown</strong>. The Atlas has a total percentage for IT from this state, but its data don’t identify the destination. Which counts would you expect there?</p>
        <p>We can still say the destination has 72 protons and 106 neutrons. To draw an arrow and calculate its energy drop, we’d also need to know which lower state the nucleus reached.</p>`,
      prompt:'Compare the two IT energy drops from Hf-178m2 to Hf-178. Then select m3 and look for its destination.'
    }
  ],
  beyond:`<p>How many <strong>140.51 keV gamma rays</strong> would we expect from 100 decays of Tc-99m? On page 4 of the ${reference(technetium,'evaluated decay scheme')}, the number 99 beside the 140.511 keV step counts how often that step occurs per 100 decays. It includes both gamma emission and internal conversion.</p>
    <p>On page 2, the evaluators give the number of photons separately in the comments for that step. On average, about <strong>89 photons of 140.51 keV</strong> come out per 100 Tc-99m decays. About ten more nuclei take the same step by internal conversion. A small fraction skip the intermediate level altogether.</p>`,
  reading:[
    {url:gamma,title:'Gamma decay',source:'Lawrence Berkeley National Laboratory',level:'Introduction'},
    {url:glossary,title:'Nuclear levels, isomers and half-lives',source:'National Nuclear Data Center',level:'NuDat glossary'},
    {url:conversion,title:'Gamma emission and internal conversion',source:'National Nuclear Data Center',level:'NuDat guide'},
    {url:technetium,title:'Technetium-99m decay data and diagram',source:'National Nuclear Data Center',level:'Technical reference · PDF'},
    {url:hafnium,title:'Ground state and isomers of hafnium-178',source:'National Nuclear Data Center',level:'NuDat chart'}
  ]
}
