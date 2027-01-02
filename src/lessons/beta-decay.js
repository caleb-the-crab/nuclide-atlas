import {equation,reference} from './format.js'

const berkeley='https://www2.lbl.gov/LBL-Programs/nsd/education/ABC/wallchart/chapters/03/2.html'
const fermilab='https://neutrinos.fnal.gov/sources/beta-decay/'
const nudat='https://www.nndc.bnl.gov/nudat3/guide/betadecay.html'
const glossary='https://www.nndc.bnl.gov/nudat3/guide/glossary.html'
const zinc='https://www.nndc.bnl.gov/ensnds/64/Zn/beta_decay_12.7006_h.pdf'
const nickel='https://www.nndc.bnl.gov/ensnds/64/Ni/ec_decay_12.7006_h.pdf'

export const betaDecay={
  id:'beta-decay',title:'Beta decay',category:'Radioactive decay',
  description:'How can carbon-14 and oxygen-14 both become nitrogen-14? Trace the two paths, then predict which elements copper-64 can become.',
  view:{nucleus:'N-14',layout:'chart',states:'ground',modes:['beta-minus','ec-beta-plus'],size:.8},
  passages:[
    {
      title:'Why are there arrows at a stable nucleus?',
      body:`<p>The record for <strong>nitrogen-14</strong> (N-14) says <strong>Classified as stable</strong>. Yet two decay arrows meet at its cube. How can both observations be right?</p>
        <p>Look closely at the arrowheads. Both point <em>into</em> N-14. The nucleus at the start of an arrow is the one that decays. We call it the <strong>parent</strong>. The arrow points to the nucleus that the decay produces, called the <strong>daughter</strong>. Here nitrogen-14 is the daughter both times. A stable nucleus can be the product of a radioactive decay.</p>
        <ol>
          <li>Starting at N-14, trace the blue arrow backwards to find the label at its other end. Do the same with the pink arrow.</li>
          <li>Open <strong>Parent states</strong> in the N-14 record to check both labels. On a small screen, tap the <strong>N-14</strong> button to open the record, then choose <strong>Resume</strong> to return to the lesson.</li>
        </ol>`,
      question:'Which two nuclei can each produce nitrogen-14 in one decay? What number do all three labels share?'
    },
    {
      title:'Three elements, all with 14',
      body:`<p><strong>Carbon-14</strong> (C-14) and <strong>oxygen-14</strong> (O-14) can both become nitrogen-14.</p>
        <p>Did you notice that both rows say 100%? Imagine watching 100 carbon-14 nuclei decay. All 100 produce nitrogen-14. Now start with a separate group of 100 oxygen-14 nuclei. All 100 of those produce nitrogen-14 too. Each percentage refers to its own group of parents.</p>
        <p>How can three different elements all have 14 in their names? The number of protons, <var>Z</var>, identifies the element. Add the number of neutrons, <var>N</var>, to get the <strong>mass number</strong>, <var>A</var>.</p>
        ${equation('A = Z + N','A equals Z plus N')}
        <p>Choose <strong>Restore example</strong> if you’ve moved away from N-14. Under <strong>Parent states</strong>, open the small chevron beside <strong>C-14</strong>. The counts run from parent to daughter, just like the arrow.</p>
        <p>Carbon-14 starts with six protons and eight neutrons.</p>
        ${equation('6 + 8 = 14','Six protons plus eight neutrons make fourteen')}
        <p>Nitrogen-14 has seven of each.</p>
        ${equation('7 + 7 = 14','Seven protons plus seven neutrons make fourteen')}
        <p>The nucleus has gained one proton and lost one neutron. The total is still 14.</p>`,
      question:'What could happen to one of carbon-14’s eight neutrons to explain both changes at once?'
    },
    {
      title:'Where the new proton comes from',
      body:`<p><strong>One of the eight neutrons turns into a proton.</strong> That leaves seven neutrons and brings the proton count up to seven. A force of nature called the <strong>weak force</strong> makes this change possible. We call this decay ${reference(berkeley,'beta minus')} (β−).</p>
        <p>Why “minus” when the proton count went <em>up</em>? The sign tells us the electric charge of the <strong>beta particle</strong> that leaves the nucleus. In this decay, that particle is an electron.</p>
        <p>Where did that electron come from? A carbon atom already has electrons surrounding its nucleus. The decay creates a <em>new</em> electron inside the nucleus at the moment the neutron changes into a proton.</p>
        <p>Now the charges balance. The neutron started with zero charge. The new proton has one positive charge and the <strong>beta electron</strong> has one negative charge. Together they add up to zero.</p>
        <p>The electron leaves along with a second particle created in the decay, an ${reference(fermilab,'electron antineutrino')}. The antineutrino carries energy and has no electric charge.</p>
        <p>Trace the blue arrow from C-14. On the Segrè chart the proton count increases upwards and the neutron count increases to the right. One more proton and one fewer neutron take you one row up and one column left.</p>`,
      question:'Oxygen-14 starts with eight protons and six neutrons. Which particle must change to leave seven of each?'
    },
    {
      title:'Two ways to turn a proton into a neutron',
      body:`<p>In oxygen-14, <strong>one proton becomes a neutron</strong>. The proton count falls from eight to seven. The neutron count rises from six to seven. Follow the pink arrow from O-14 one row down and one column right to N-14.</p>
        <p>Use <strong>Restore example</strong> to return to the N-14 record. Open the chevron beside <strong>O-14</strong> under <strong>Parent states</strong>. The label <strong>EC / β+</strong> groups ${reference(nudat,'two ways to make this change')}. To tell them apart, follow the electric charge.</p>
        <p><strong>Beta plus (β+).</strong> The proton starts with one positive charge. The neutron has none. The decay creates a <strong>positron</strong> that carries the positive charge away. A positron is the electron’s antiparticle. It has the same mass as an electron and the opposite charge.</p>
        <p><strong>Electron capture (EC).</strong> A proton in the nucleus takes in one of the atom’s own electrons. Their positive and negative charges add up to zero, the charge of the new neutron. No positron comes out.</p>
        <p>Both routes release an <strong>electron neutrino</strong>. Like the antineutrino we met in beta minus decay, it carries energy and has no electric charge.</p>`,
      question:'The O-14 row says 100% beside EC / β+. Can we conclude that every O-14 decay emits a positron?'
    },
    {
      title:'Two arrows to the same destination',
      view:{nucleus:'Na-22',layout:'chart',states:'ground',modes:['beta-plus','ec'],from:'1min',size:.7},
      body:`<p><strong>No.</strong> The 100% tells us that both routes together account for all the O-14 decays. We know which daughter we’ll get. We still need a separate figure for β+ to tell us how often a positron comes out.</p>
        <p>Now look at <strong>sodium-22</strong> (Na-22). This time the Atlas has a percentage for each route. Find the two arrows running side by side from the sodium cube.</p>
        <ol>
          <li>Under <strong>Decay branches</strong>, read the destination beside <strong>β+</strong>. Then read the destination beside <strong>EC</strong>.</li>
          <li>Open both chevrons. In each row, 11 protons and 11 neutrons become 10 protons and 12 neutrons. Both arrows end at <strong>neon-22</strong> (Ne-22).</li>
          <li>Compare the percentages. Each is a share of <em>all</em> Na-22 decays. Each individual nucleus takes just one of the two routes.</li>
        </ol>`,
      question:'In 100 Na-22 decays, how many neon-22 nuclei would you expect? About how many positrons would you expect?'
    },
    {
      title:'Why the mass number stays the same',
      body:`<p>We expect <strong>100 neon-22 nuclei</strong> and about <strong>90 positrons</strong>. Only the β+ decays (90.33%) emit positrons. The rest (9.67%) capture electrons. The split can vary from one group of 100 decays to the next.</p>
        <p>Either way, the nucleus trades one proton for one neutron. That explains why the 22 stays in the name. We can check the rule for any starting counts, <var>Z</var> protons and <var>N</var> neutrons.</p>
        <p>For <strong>β+ or EC</strong>, subtract one proton and add one neutron.</p>
        ${equation('(Z − 1) + (N + 1) = A','Z minus one, added to N plus one, equals A')}
        <p>For <strong>β−</strong>, add one proton and subtract one neutron.</p>
        ${equation('(Z + 1) + (N − 1) = A','Z plus one, added to N minus one, equals A')}
        <p>In each sum the +1 and −1 cancel. The mass number counts only protons and neutrons. If you see a longer label such as <strong>β−n</strong>, the final n means a neutron leaves after the beta step. That extra step reduces the mass number by one.</p>
        <p>The beta step alone follows a diagonal where the <em>sum</em> of the counts stays the same. Nuclei of different elements with the same mass number are called ${reference(glossary,'isobars')}. If you’ve explored alpha decay, you’ve seen the other diagonal, where the <em>difference</em> between the counts stays the same.</p>`,
      question:'Copper-64 has 29 protons and 35 neutrons. Predict both counts after β−. Starting again at copper, what counts would EC or β+ give?'
    },
    {
      title:'One parent with two possible daughters',
      view:{nucleus:'Cu-64',layout:'chart',states:'ground',modes:['beta-minus','ec-beta-plus'],size:.8},
      body:`<p>Look at the arrowheads around <strong>Cu-64</strong>. At the beginning of this lesson, two arrows pointed <em>into</em> nitrogen-14. Here both point <em>away</em> from copper-64. Start each prediction at the copper cube.</p>
        <p><strong>Up and left by β−.</strong> One neutron becomes a proton. Add one to 29 and subtract one from 35. With <strong>30 protons and 34 neutrons</strong>, the daughter is <strong>zinc-64</strong> (Zn-64).</p>
        <p><strong>Down and right by EC or β+.</strong> One proton becomes a neutron. Subtract one from 29 and add one to 35. With <strong>28 protons and 36 neutrons</strong>, the daughter is <strong>nickel-64</strong> (Ni-64).</p>
        <p>Open the chevron beside each destination to check your counts. Both totals are 64. Nuclei with the same mass number can have slightly different masses. Those differences matter because a decay can happen on its own only if it releases energy. Copper-64 can release energy in either direction.</p>
        <p>Look at the <strong>β−</strong> row leading to zinc. The number beside <strong>Q</strong> is the energy available in one decay, <strong>579.82 kiloelectronvolts</strong> (keV). We’ll round that to 579.8 keV.</p>`,
      question:'Does the beta electron carry away all 579.8 keV every time Cu-64 decays to zinc?'
    },
    {
      title:'How the products share the energy',
      body:`<p><strong>No.</strong> The beta electron shares the available energy with the electron antineutrino. The zinc nucleus moves in response to the two departing particles. This motion, called <strong>recoil</strong>, takes a little energy too.</p>
        <p>Imagine one decay in which the electron takes 200 keV as energy of motion, called <strong>kinetic energy</strong>. Subtract that from the total to see how much is left for the other products, in keV.</p>
        ${equation('579.8 − 200 = 379.8','Five hundred seventy-nine point eight minus two hundred equals three hundred seventy-nine point eight kiloelectronvolts')}
        <p>Almost all of those remaining 379.8 keV go to the antineutrino. In another decay the electron might take 400 keV, leaving only 179.8 keV. Both decays make zinc-64. The electron can take a continuous range of energies, from close to zero to almost the entire 579.8 keV.</p>
        <p>On page 2 of the ${reference(zinc,'copper-64 decay data for zinc')}, look for <strong>av Eβ</strong>. The average electron energy is about <strong>191 keV</strong>. The same row lists <strong>579.6 keV</strong> for the whole decay. The Atlas calculates Q from the AME2026 masses. The difference of about 0.2 keV is smaller than the uncertainty of 0.6 keV in the table.</p>
        <p>Now use <strong>Restore example</strong> and compare the percentages beside the two destinations. Those tell us how often each daughter forms.</p>`,
      question:'Which daughter is more common, nickel-64 or zinc-64? Does that tell you whether copper-64 emits more positrons or more beta electrons?'
    },
    {
      title:'Counting daughters and counting particles',
      body:`<p><strong>Nickel-64 is more common.</strong> To compare the two kinds of beta particles, we need to look at what each arrow includes.</p>
        <p><strong>Cu-64 → Zn-64.</strong> The Atlas gives <strong>38.48 ± 0.26%</strong> for β−. The uncertainty is 0.26 percentage points. Every decay along this arrow produces one zinc nucleus and one beta electron. Counting the zinc nuclei tells us exactly how many beta electrons came out.</p>
        <p><strong>Cu-64 → Ni-64.</strong> The Atlas gives <strong>61.52%</strong> for EC / β+. Every decay along this arrow produces one nickel nucleus. Only the β+ decays produce a positron. The rest capture an electron.</p>
        <p>Think back to sodium-22. We could count positrons there because the Atlas gave β+ its own percentage. Here we know only the combined share. We need one more number to settle the question.</p>`,
      prompt:'Compare the two Cu-64 branches. Which percentage counts beta electrons? Which one groups two routes to nickel?'
    }
  ],
  beyond:`<p>Open the ${reference(nickel,'copper-64 decay diagram for nickel')} on page 3. Find <strong>Iβ+</strong>, the column counting positrons. The entry <strong>17.49</strong> means about <strong>17.5 positrons per 100 copper-64 decays</strong>. The starting group is all copper-64 decays, including those that make zinc.</p>
    <p>We can now estimate the split using the central values. Subtract the share that emits positrons from the full 61.52% that makes nickel.</p>
    ${equation('61.52% − 17.49% = 44.03%','Sixty-one point five two percent minus seventeen point four nine percent equals forty-four point zero three percent')}
    <p>About <strong>44%</strong> of all copper-64 decays are electron captures. The two entries under <strong>Iε</strong> count captures that leave nickel at two different energies. Adding them gives the same result to the precision shown here.</p>
    <p>Try those percentages with 10,000 copper-64 decays. We’d expect about <strong>3,848 beta electrons</strong>, <strong>1,749 positrons</strong> and <strong>4,403 electron captures</strong>. The last two groups both make nickel. That’s how copper-64 can produce more nickel than zinc while emitting more than twice as many beta electrons as positrons.</p>`,
  reading:[
    {url:berkeley,title:'Beta decay',source:'Lawrence Berkeley National Laboratory',level:'Introduction'},
    {url:fermilab,title:'Neutrinos from beta decay',source:'Fermilab',level:'Further exploration'},
    {url:nudat,title:'Beta decay and electron capture',source:'National Nuclear Data Center',level:'NuDat guide'},
    {url:zinc,title:'Copper-64 decay to zinc-64',source:'National Nuclear Data Center',level:'Technical reference · PDF'},
    {url:nickel,title:'Copper-64 decay to nickel-64',source:'National Nuclear Data Center',level:'Technical reference · PDF'}
  ]
}
