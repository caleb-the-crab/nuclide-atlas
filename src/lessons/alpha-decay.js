import {equation,reference} from './format.js'

const berkeley='https://www2.lbl.gov/LBL-Programs/nsd/education/ABC/wallchart/chapters/03/1.html'
const college='https://openstax.org/books/college-physics/pages/31-4-nuclear-decay-and-conservation-laws'
const reactions='https://openstax.org/books/university-physics-volume-3/pages/10-4-nuclear-reactions'
const transmutation='https://openstax.org/books/chemistry-2e/pages/21-4-transmutation-and-nuclear-energy'
const tunnelling='https://openstax.org/books/university-physics-volume-3/pages/7-6-the-quantum-tunneling-of-particles-through-potential-barriers'
const evaluation='https://www.nndc.bnl.gov/ensnds/206/Pb/a_decay.pdf'

const chart={nucleus:'Po-210',layout:'chart',states:'ground',modes:['alpha']}

export const alphaDecay={
  id:'alpha-decay',title:'Alpha decay',category:'Radioactive decay',
  description:'Polonium-210 becomes lead-206. Where did the other four particles go? Follow two yellow arrows and account for every proton and neutron.',
  view:chart,
  passages:[
    {
      title:'Which arrow starts at polonium?',
      body:`<p>Find <strong>polonium-210</strong>, labelled <strong>Po-210</strong> on the Segrè chart. Two yellow arrows touch its cube. One shows how a polonium nucleus can form. The other shows what happens when that nucleus decays.</p>
        <p>The <strong>nucleus</strong> is the tiny core of an atom. In <strong>alpha decay</strong>, a small group of particles leaves that core together. We call the group an <strong>alpha particle</strong>. We can work out what’s in it by comparing the two ends of an arrow.</p>
        <p>The arrow starts at the nucleus that decays, called the <strong>parent</strong>. Its tip points to the nucleus left behind, called the <strong>daughter</strong>. Let’s start with polonium as the parent.</p>
        <ol>
          <li>Find <strong>Decay branches</strong> in the Po-210 record. On a small screen, tap the <strong>Po-210</strong> button to open the record.</li>
          <li>Look for the Greek letter <strong>α</strong>, pronounced “alpha”. Select the destination beside it to follow the yellow arrow out of Po-210.</li>
          <li>Read the name at the top of the new record. If the lesson has folded away, choose <strong>Resume</strong>.</li>
        </ol>`,
      question:'Which element did you reach, and what number follows its name?'
    },
    {
      title:'How polonium becomes lead',
      body:`<p>The arrow ends at <strong>lead-206</strong>. Lead’s chemical symbol is <strong>Pb</strong>, so the Atlas labels this cube <strong>Pb-206</strong>.</p>
        <p>Look at <strong>Protons · Z</strong> in the Pb-206 record. The number of protons in a nucleus is its <strong>atomic number</strong>. That number tells us which element we have. Every lead nucleus has 82 protons. Every polonium nucleus has 84.</p>
        <p>Choose <strong>Restore example</strong> (the target icon) to bring back Po-210. Under <strong>Decay branches</strong>, open the small chevron beside Pb-206. You can now compare both nuclei without switching records.</p>
        <p>Read <strong>Z 84 → 82</strong> as “the nucleus started with 84 protons and ended with 82”. Losing those two protons changed the element from polonium to lead. A change from one element to another is called ${reference(transmutation,'nuclear transmutation')}.</p>
        <p>Now read the counts beside <strong>N</strong>, the number of neutrons.</p>`,
      question:'The proton count fell by two. Why did the number in the name fall by four, from 210 to 206?'
    },
    {
      title:'Where the four particles went',
      body:`<p><strong>Two neutrons left too.</strong> The neutron count fell from 126 to 124. The number in the name counts protons and neutrons together. We call this total the <strong>mass number</strong>, <var>A</var>.</p>
        ${equation('A = Z + N','A equals Z plus N')}
        <p>Before the decay, polonium-210 had 84 protons and 126 neutrons.</p>
        ${equation('210 = 84 + 126','Two hundred ten equals eighty-four protons plus one hundred twenty-six neutrons')}
        <p>Afterwards, lead-206 has 82 protons and 124 neutrons.</p>
        ${equation('206 = 82 + 124','Two hundred six equals eighty-two protons plus one hundred twenty-four neutrons')}
        <p>Now we know what’s in the ${reference(berkeley,'alpha particle')}. The two protons and two neutrons are tightly bound together. That’s exactly what makes up the nucleus of a helium-4 atom. The alpha particle has a charge of +2 because it has two protons and no electrons.</p>
        <p>The arrow points to just one product, the lead nucleus. To ${reference(college,'account for all the protons and neutrons')}, add the mass numbers of both products.</p>
        ${equation('206 + 4 = 210','Two hundred six in the lead nucleus plus four in the alpha particle equals two hundred ten')}`,
      question:'Now suppose Po-210 is the daughter. What mass number did its parent have just before it emitted an alpha particle?'
    },
    {
      title:'Following the other arrow backwards',
      body:`<p>The parent had a mass number of <strong>214</strong>. Start with the 210 particles left in polonium and add back the four that escaped.</p>
        ${equation('210 + 4 = 214','Two hundred ten plus four equals two hundred fourteen')}
        <p>To find the element, add two protons to polonium’s 84. That gives <strong>86 protons</strong>, which identifies radon. Adding two neutrons to polonium’s 126 gives <strong>128 neutrons</strong>. Together those counts identify <strong>radon-214</strong> (Rn-214).</p>
        <p>Check your prediction in the Po-210 record. Open <strong>Parent states</strong> and find the row marked <strong>α</strong>. You’ll see other parents here too. This chart view shows only the yellow alpha arrows.</p>
        <p>Now follow both arrows in the direction of decay. First Rn-214 becomes Po-210. Then Po-210 becomes Pb-206. Polonium is the daughter in the first decay and the parent in the second.</p>`,
      question:'By the time Rn-214 has become Pb-206, how many alpha particles have left? How many protons and neutrons did they carry away altogether?'
    },
    {
      title:'Why the arrows line up',
      body:`<p>Each decay released one alpha particle. The <strong>two alpha particles</strong> carried away four protons and four neutrons altogether. That accounts for the drop of eight in the mass number, from 214 to 206.</p>
        <p>On the Segrè chart the proton count increases upwards and the neutron count increases to the right. Each alpha decay takes us <strong>two rows down</strong> and <strong>two columns left</strong>. Repeating the same move puts all three cubes on one diagonal.</p>
        <p>There’s a number we can use to identify this diagonal. Imagine pairing each proton with one neutron, just as a way of counting. How many neutrons would be left over?</p>
        <p>For radon-214, subtract the 86 paired neutrons from all 128 neutrons.</p>
        ${equation('128 − 86 = 42','One hundred twenty-eight minus eighty-six equals forty-two')}
        <p>Repeat the subtraction for polonium-210.</p>
        ${equation('126 − 84 = 42','One hundred twenty-six minus eighty-four equals forty-two')}
        <p>Finally, try lead-206.</p>
        ${equation('124 − 82 = 42','One hundred twenty-four minus eighty-two equals forty-two')}
        <p>Each nucleus has 42 more neutrons than protons. We call the difference <var>N</var> − <var>Z</var> the <strong>neutron excess</strong>.</p>`,
      question:'Uranium-238 has 146 neutrons and 92 protons, a neutron excess of 54. What will the excess be after one alpha decay?'
    },
    {
      title:'Does the same rule work for uranium?',
      body:`<p>The excess stays at <strong>54</strong>. Uranium-238 loses two neutrons, leaving 144. It also loses two protons, leaving 90. That gives us thorium-234.</p>
        ${equation('144 − 90 = 54','One hundred forty-four neutrons minus ninety protons leaves an excess of fifty-four')}
        <p>Think back to our pairs. An alpha particle takes away exactly two pairs, each made up of a proton and a neutron. That leaves just as many extra neutrons as we had before.</p>
        <p>We can write the same argument for any parent. Start with <var>N</var> neutrons and <var>Z</var> protons. The daughter has <var>N</var> − 2 neutrons and <var>Z</var> − 2 protons. To find its neutron excess, subtract the second count from the first.</p>
        ${equation('(N − 2) − (Z − 2)','N minus two, minus the quantity Z minus two')}
        <p>If we subtracted all <var>Z</var> protons, we’d be counting two that have already left. Add 2 back to correct for them. The −2 and +2 cancel.</p>
        ${equation('N − 2 − Z + 2 = N − Z','N minus two minus Z plus two equals N minus Z')}
        <p>A single alpha decay always preserves the neutron excess. The value depends on where we start. It was 54 for uranium and 42 for radon. If another process follows, such as beta decay, we’ll need to check the counts again.</p>`,
      question:'If the Atlas uses neutron excess to set depth in the periodic table, will Rn-214, Po-210 and Pb-206 sit at one depth or three?'
    },
    {
      title:'One diagonal becomes one row',
      view:{...chart,layout:'electron',position:100,depth:'excess'},
      body:`<p><strong>All three sit at the same depth.</strong> The Atlas has folded the chart into the electron periodic table. Radon, polonium and lead belong to the same row of this table. All three cubes line up across that row with no step forwards or backwards because each has a neutron excess of 42.</p>
        <p>Try changing what depth measures. Choose <strong>Explore</strong> if you need more room for the controls.</p>
        <ol>
          <li>Drag to rotate the table so you can look along the row of cubes. You can also focus the chart and hold Shift while pressing the arrow keys.</li>
          <li>Open <strong>Appearance</strong> (the sliders icon). Change <strong>Depth</strong> from <strong>Excess (N − Z)</strong> to <strong>Neutrons (N)</strong>. The three cubes now sit at different depths because the neutron counts are 128, 126 and 124.</li>
          <li>Switch back to <strong>Excess (N − Z)</strong> and close Appearance. Watch the three cubes line up again.</li>
        </ol>
        <p>Now compare the percentages beside the two arrows in the Po-210 record. You’ll find Rn-214 under <strong>Parent states</strong> and Pb-206 under <strong>Decay branches</strong>.</p>`,
      question:'Both arrows show 100%. Does that mean Rn-214 and Po-210 decay at the same rate?'
    },
    {
      title:'What does 100% tell us?',
      view:chart,
      body:`<p><strong>No.</strong> The percentage answers “When a nucleus decays, which path does it take?” Here both parents decay by emitting an alpha particle. For the timing, look at the <strong>half-life</strong>.</p>
        <p>Imagine starting with a large group of identical radioactive nuclei and adding no more. The half-life is the time it takes for about half of those original nuclei to decay. We can’t predict the exact moment when any particular nucleus will decay.</p>
        <p>We’re back on the Segrè chart with <strong>Po-210</strong> selected. Its half-life is about <strong>138 days</strong>. Open <strong>Parent states</strong> and select <strong>Rn-214</strong>. Its half-life is just <strong>259 ± 3 ns</strong>. The ± gives the uncertainty in the evaluated half-life. One nanosecond is a billionth of a second.</p>
        <p>Let’s look for a clue to this enormous difference. Use <strong>Restore example</strong> and open the chevrons beside <strong>Rn-214</strong> under Parent states and <strong>Pb-206</strong> under Decay branches. Find the number labelled <strong>Q</strong> in each row. It gives the energy released per decay in megaelectronvolts (MeV).</p>`,
      question:'Which decay releases more energy, Rn-214 becoming Po-210 or Po-210 becoming Pb-206? Which parent has the shorter half-life?'
    },
    {
      title:'Why the difference in waiting times?',
      body:`<p><strong>Radon-214</strong> releases more energy and has the shorter half-life. The step from radon to polonium releases about <strong>9.21 MeV</strong>. The step from polonium to lead releases about <strong>5.41 MeV</strong>.</p>
        <p>Where does the energy come from? The mass number counts protons and neutrons. Their arrangement affects the actual mass of the nucleus. The daughter and the alpha particle together have slightly less mass than the parent. That difference in mass corresponds to the ${reference(reactions,'energy the decay releases')}.</p>
        <p>Inside the nucleus, the nuclear force holds the particles together. A little further out, that attraction fades and the positive charges of the alpha particle and the daughter push them apart. In between lies an energy barrier.</p>
        <p>Picture a ball in a hollow. If it has too little energy to roll over the rim, it stays inside. An alpha particle has a chance of getting through the barrier even with too little energy to go over it. This is called ${reference(tunnelling,'quantum tunnelling')}.</p>
        <p>With more energy, the particle has a narrower barrier to cross. Even a small increase in energy can make escape much more likely in a given time. This helps explain the different half-lives. The structure of each nucleus also matters.</p>`,
      question:'A Po-210 decay releases about 5.41 MeV. If the alpha particle carries away about 5.30 MeV, what else could be moving?'
    },
    {
      title:'The lead nucleus moves too',
      body:`<p>The <strong>lead-206 nucleus</strong> moves in the opposite direction. We call this backwards motion <strong>recoil</strong>.</p>
        <p>Imagine two skaters, one much heavier than the other, standing still on ice. When they push off each other, both move. The lighter skater moves faster and carries more of the energy of motion.</p>
        <p>The same thing happens when a Po-210 nucleus at rest decays. The usual alpha particle carries away about 5.3043 MeV. The much heavier lead nucleus takes almost all the rest. Subtract the alpha particle’s energy from the Q value in the Atlas to estimate the recoil energy in MeV.</p>
        ${equation('5.4075 − 5.3043 = 0.1032','Five point four zero seven five minus five point three zero four three equals zero point one zero three two megaelectronvolts')}
        <p>So the lead nucleus takes about a tenth of a MeV. When lead-206 forms in its lowest energy state, these two moving particles share almost all the energy given by <strong>Q</strong>.</p>
        <p>Look back at the yellow arrow from Po-210. Its tip tells you which nucleus remains. The α tells you what left. Together those two products account for all 84 protons and all 126 neutrons.</p>`,
      prompt:'Open the Po-210 branch to Pb-206. Compare its Q value with the 5.30 MeV carried by the usual alpha particle.'
    }
  ],
  beyond:`<p>Why say “the usual alpha particle”? Look beside the branch to Pb-206 for <strong>Exact energy state unknown</strong>. The percentage tells us how often lead-206 forms. To learn how much energy the lead nucleus has when it first forms, we need a more detailed source.</p>
    <p>Almost every Po-210 decay leaves lead in its lowest energy state, the <strong>ground state</strong>. Occasionally the lead nucleus starts with extra energy. That leaves less energy for the two particles to share as motion.</p>
    <p>On page 1 of the ${reference(evaluation,'evaluated Po-210 decay scheme')}, find the table headed <strong>α radiations</strong>. The row starting with 5304.33 gives the usual alpha particle energy in kiloelectronvolts (keV). There are 1,000 keV in one MeV.</p>
    <p>In the row starting with 4516.58, the alpha particle carries away about 788 keV less. The lead nucleus also recoils more slowly, taking about 15 keV less. Where did that energy go?</p>
    <p>The lead nucleus starts about <strong>803 kiloelectronvolts</strong> above its ground state. That accounts for both differences. It soon releases that extra energy, usually as a gamma ray. The diagram on page 2 shows this step.</p>
    <p>Only about <strong>0.00123%</strong> of Po-210 decays take this route, roughly 12 in a million. Both routes produce lead-206, so the Atlas includes them in the same yellow arrow.</p>`,
  reading:[
    {url:berkeley,title:'Alpha decay',source:'Lawrence Berkeley National Laboratory',level:'Introduction'},
    {url:college,title:'Nuclear decay and conservation laws',source:'OpenStax College Physics',level:'Textbook'},
    {url:reactions,title:'Nuclear reactions',source:'OpenStax University Physics',level:'Undergraduate textbook'},
    {url:tunnelling,title:'Quantum tunnelling and alpha decay',source:'OpenStax University Physics',level:'Undergraduate textbook'},
    {url:evaluation,title:'Evaluated Po-210 alpha decay scheme',source:'National Nuclear Data Center',level:'Technical reference · PDF'}
  ]
}
