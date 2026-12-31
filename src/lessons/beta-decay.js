import {equation,reference} from './format.js'

const berkeley='https://www2.lbl.gov/LBL-Programs/nsd/education/ABC/wallchart/chapters/03/2.html'
const fermilab='https://neutrinos.fnal.gov/sources/beta-decay/'
const nudat='https://www.nndc.bnl.gov/nudat3/guide/betadecay.html'
const glossary='https://www.nndc.bnl.gov/nudat3/guide/glossary.html'
const copper='https://www.nndc.bnl.gov/ensnds/64/Ni/ec_decay_12.7006_h.pdf'

export const betaDecay={
  id:'beta-decay',title:'Beta decay',category:'Radioactive decay',
  description:'Trace two arrows into nitrogen-14. Can you predict where two arrows leaving copper-64 will land?',
  view:{nucleus:'N-14',layout:'chart',states:'ground',modes:['beta-minus','ec-beta-plus'],size:.8},
  passages:[
    {
      title:'Where the arrows meet',
      body:`<p><strong>Nitrogen-14</strong> is stable. So why do two decay arrows touch its cube on the Segrè chart?</p>
        <p>Look at the arrowheads. Both point <em>into</em> <strong>N-14</strong>. The nucleus that decays is the <strong>parent</strong>. The nucleus it produces is the <strong>daughter</strong>. Trace each arrow back to its parent.</p>
        <p>Check <strong>Parent states</strong> in the N-14 record. On a small screen, tap the <strong>N-14</strong> button to inspect it, then <strong>Resume</strong> to come back.</p>`,
      question:'Which two elements can each become N-14 in one decay?'
    },
    {
      title:'Three elements, one number',
      body:`<p><strong>Carbon-14</strong> and <strong>oxygen-14</strong> can both become nitrogen-14. If you saw 100% twice, each percentage belongs to a different parent.</p>
        <p>Use <strong>Restore example</strong> if you’ve moved away from N-14. Under <strong>Parent states</strong>, open the chevron beside <strong>C-14</strong>. Read the proton count, <var>Z</var>, first and the neutron count, <var>N</var>, second.</p>
        <p>Carbon-14</p>
        ${equation('6 + 8 = 14','Six protons plus eight neutrons make fourteen')}
        <p>Nitrogen-14</p>
        ${equation('7 + 7 = 14','Seven protons plus seven neutrons make fourteen')}
        <p>The proton count tells us the element. Adding both counts gives the <strong>mass number</strong>, <var>A</var>.</p>
        ${equation('A = Z + N','A equals Z plus N')}
        <p>Both sums come to 14, even though the two atoms have slightly different masses.</p>`,
      question:'How can C-14 gain a proton and lose a neutron in one step?'
    },
    {
      title:'Why the minus sign?',
      body:`<p>One neutron <strong>turns into a proton</strong>. The weak force makes this change possible. We call this decay ${reference(berkeley,'beta minus')} (β−).</p>
        <p>A neutron has no electric charge. The new proton has a positive charge. A newly created <strong>electron</strong> carries away a matching negative charge. That’s where the minus sign comes from.</p>
        <p>This <strong>beta electron</strong> leaves the nucleus along with another particle created in the decay, an ${reference(fermilab,'electron antineutrino')}. The antineutrino has no electric charge.</p>
        <p>Follow the blue arrow from C-14. One more proton takes you one place up. One fewer neutron takes you one place left.</p>`,
      question:'O-14 has eight protons and six neutrons. What must change to reach N-14?'
    },
    {
      title:'From the other side',
      body:`<p>This time <strong>a proton becomes a neutron</strong>. That leaves seven of each. Use <strong>Restore example</strong> (the target icon) to find the pink arrow from O-14. It runs one place down and one to the right.</p>
        <p>There are ${reference(nudat,'two ways to make this change')}.</p>
        <p>In <strong>beta plus decay</strong> (β+), a <strong>positron</strong> carries away the positive charge. It’s the electron’s antiparticle, with the same mass and the opposite charge.</p>
        <p>In <strong>electron capture</strong> (EC), the proton takes in one of the atom’s electrons. Their opposite charges cancel. No positron comes out.</p>
        <p>Both processes release an <strong>electron neutrino</strong>, which carries no electric charge.</p>`,
      question:'Does 100% beside EC / β+ mean every O-14 decay emits a positron?'
    },
    {
      title:'Two ways to make neon',
      view:{nucleus:'Na-22',layout:'chart',states:'ground',modes:['beta-plus','ec'],from:'1min',size:.7},
      body:`<p>No. The Atlas groups both routes under <strong>EC / β+</strong>. All those decays make nitrogen-14. The percentage alone can’t tell us how many emit a positron.</p>
        <p>Now look at <strong>sodium-22</strong> (Na-22). Here the Atlas has separate figures. Follow the two arrows side by side and check where they end.</p>
        <p>In the Na-22 record, compare <strong>β+</strong> and <strong>EC</strong> under <strong>Decay branches</strong>.</p>`,
      question:'In 100 Na-22 decays, about how many make Ne-22? How many emit a positron?'
    },
    {
      title:'One diagonal, one mass number',
      body:`<p><strong>All 100</strong> make neon-22. On average, about <strong>91</strong> emit a positron (90.57%) and the other <strong>9</strong> capture an electron (9.43%). Either way, 11 protons and 11 neutrons become 10 protons and 12 neutrons.</p>
        <p>Try adding the counts after a single β− step.</p>
        ${equation('(Z + 1) + (N − 1) = A','Z plus one, added to N minus one, equals A')}
        <p>For β+ or EC, the plus and minus signs trade places. Either way, the changes cancel. You stay on a diagonal of constant mass number. Nuclides on that diagonal are ${reference(glossary,'isobars')}.</p>
        <p>If you’ve explored alpha decay, you’ve seen the other diagonal. An alpha step preserves the <em>difference</em> between the counts. A beta step preserves their <em>sum</em>.</p>
        <p>Now imagine two arrows pointing <em>away</em> from copper-64. It can decay in either direction.</p>`,
      question:'Cu-64 has 29 protons and 35 neutrons. What counts follow β−? What about EC or β+?'
    },
    {
      title:'When the arrows point out',
      view:{nucleus:'Cu-64',layout:'chart',states:'ground',modes:['beta-minus','ec-beta-plus'],size:.8},
      body:`<p>Check your predictions against the two arrows leaving <strong>Cu-64</strong>. Open the chevron beside each branch to see the counts.</p>
        <p><strong>Up and left</strong>, β− gives 30 protons and 34 neutrons. That’s <strong>zinc-64</strong> (Zn-64).</p>
        <p><strong>Down and right</strong>, EC or β+ gives 28 protons and 36 neutrons. That’s <strong>nickel-64</strong> (Ni-64).</p>
        <p>Nitrogen-14 had two parents. Copper-64 has two possible daughters. The counts tell us where each arrow would land. For a decay to happen on its own, it must also release energy. Here both directions do.</p>
        <p>More decays lead to nickel than to zinc. Would you expect copper-64 to emit more positrons than beta electrons?</p>`,
      prompt:'Can you tell whether Cu-64 emits more positrons or more beta electrons?'
    }
  ],
  beyond:`<p>The Atlas gives us only part of the answer. <strong>38.48%</strong> of copper-64 decays emit a beta electron. The <strong>61.52%</strong> that produce nickel include electron capture as well as positron emission.</p>
    <p>Look at the diagram on page 3 of the ${reference(copper,'evaluated copper-64 decay scheme')}. Under <strong>Iβ+</strong> you’ll find 17.49. That means about <strong>17.5 positrons per 100 copper-64 decays</strong>. The two numbers under <strong>Iε</strong> count captures that leave nickel at two different energies.</p>
    <p>So nickel is the more common daughter, yet copper-64 emits <strong>more than twice as many beta electrons as positrons</strong>.</p>`,
  reading:[
    {url:berkeley,title:'Beta decay',source:'Lawrence Berkeley National Laboratory',level:'Introduction'},
    {url:fermilab,title:'Neutrinos from beta decay',source:'Fermilab',level:'Further exploration'},
    {url:nudat,title:'Beta decay and electron capture',source:'National Nuclear Data Center',level:'NuDat guide'},
    {url:copper,title:'Copper-64 decay to nickel-64',source:'National Nuclear Data Center',level:'Technical reference · PDF'}
  ]
}
