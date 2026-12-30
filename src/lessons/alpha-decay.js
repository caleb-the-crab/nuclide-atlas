import {equation,reference} from './format.js'

const berkeley='https://www2.lbl.gov/LBL-Programs/nsd/education/ABC/wallchart/chapters/03/1.html'
const college='https://openstax.org/books/college-physics/pages/31-4-nuclear-decay-and-conservation-laws'
const reactions='https://openstax.org/books/university-physics-volume-3/pages/10-4-nuclear-reactions'
const transmutation='https://openstax.org/books/chemistry-2e/pages/21-4-transmutation-and-nuclear-energy'
const evaluation='https://www.nndc.bnl.gov/ensnds/206/Pb/a_decay.pdf'

export const alphaDecay={
  id:'alpha-decay',title:'Alpha decay',category:'Radioactive decay',
  description:'Follow two yellow arrows through polonium-210. Discover what stays the same as one element becomes another.',
  view:{nucleus:'Po-210',layout:'chart',states:'ground',modes:['alpha']},
  passages:[
    {
      title:'A piece of the nucleus',
      body:`<p>Some radioactive nuclei release a tightly bound group of two protons and two neutrons. We call this group an ${reference(berkeley,'alpha particle')} (α).</p>
        <p>Look for <strong>polonium-210</strong>, labelled <strong>Po-210</strong> on the Segrè chart. One yellow α arrow leads into it. Another leads away. Other bright neighbours can also produce Po-210, but this view shows only alpha arrows.</p>
        <p>Follow the arrow leading away from Po-210. You can select the cube at its tip or the destination under <strong>Decay branches</strong>.</p>`,
      question:'Which element does polonium-210 become?'
    },
    {
      title:'Changing elements',
      body:`<p>It becomes <strong>lead-206</strong>, written <strong>Pb-206</strong>.</p>
        <p>Polonium has 84 protons. When two leave with the alpha particle, 82 remain. Every nucleus with 82 protons belongs to the element lead.</p>
        <p>We’ve just seen an example of ${reference(transmutation,'nuclear transmutation')}. A change inside the nucleus has turned one element into another.</p>`,
      question:'Why did the number after the element’s name drop by four if only two protons left?'
    },
    {
      title:'Counting the particles',
      body:`<p>Two neutrons left too. The number after the element’s name counts protons and neutrons together. We call it the <strong>mass number</strong>, <var>A</var>.</p>
        <p>The proton count is the <strong>atomic number</strong>, <var>Z</var>. The neutron count is <var>N</var>. Add them to find the mass number.</p>
        ${equation('A = Z + N','A equals Z plus N')}
        <p>For polonium-210 we get</p>
        ${equation('210 = 84 + 126','210 equals 84 plus 126')}
        <p>For lead-206 we get</p>
        ${equation('206 = 82 + 124','206 equals 82 plus 124')}
        <p>The four missing particles are all in the alpha particle. That’s one way to ${reference(college,'keep track of what a decay conserves')}.</p>`,
      question:'What mass number must a nucleus have to produce polonium-210 by alpha decay?'
    },
    {
      title:'Working backwards',
      body:`<p>The original nucleus, or <strong>parent</strong>, had four more particles. Its mass number was <strong>214</strong>.</p>
        <p>Two of those extra particles were protons. Add two to 84 and you get 86, the atomic number of radon. Our parent is <strong>radon-214</strong>.</p>
        <p>Find the arrow leading into Po-210 to check. If you’ve moved on to lead, use <strong>Restore example</strong> (the target icon) to see both arrows again.</p>
        <p>Notice how both arrows follow the same diagonal. Each step takes you two places down and two to the left.</p>`,
      question:'What might stay the same about all three nuclei through both decays?'
    },
    {
      title:'Finding a pattern',
      body:`<p>Each nucleus has exactly <strong>42 more neutrons than protons</strong>. Try subtracting the proton count from the neutron count in each one.</p>
        <p>Radon-214</p>
        ${equation('128 − 86 = 42','128 minus 86 equals 42')}
        <p>Polonium-210</p>
        ${equation('126 − 84 = 42','126 minus 84 equals 42')}
        <p>Lead-206</p>
        ${equation('124 − 82 = 42','124 minus 82 equals 42')}
        <p>This difference, <var>N</var> − <var>Z</var>, is the <strong>neutron excess</strong>. It tells us how many neutrons would be left if we paired each proton with a neutron in these nuclei.</p>`,
      question:'Is this a coincidence, or does every ordinary alpha decay preserve the neutron excess?'
    },
    {
      title:'From an observation to a rule',
      body:`<p>Every ordinary alpha decay preserves it. We can see why without choosing a particular nucleus.</p>
        <p>Start with <var>N</var> neutrons and <var>Z</var> protons. After one alpha particle leaves, the neutron excess is</p>
        ${equation('(N − 2) − (Z − 2)','N minus two, minus the quantity Z minus two')}
        <p>We’re subtracting the whole second bracket. That means subtracting <var>Z</var> and then subtracting negative two. Subtracting a negative is the same as adding, so we get</p>
        ${equation('N − 2 − Z + 2 = N − Z','N minus two minus Z plus two equals N minus Z')}
        <p>The two changes cancel. With a little algebra, we’ve proved a rule even for nuclei we haven’t looked at. If a single arrow includes another process, such as beta decay, the whole path needn’t obey this rule.</p>`,
      question:'If we use neutron excess for depth in the periodic table, where will these three nuclei sit?'
    },
    {
      title:'Seeing the mathematics',
      body:`<p>All three sit at the <strong>same depth</strong>. Let’s see it in the electron periodic table.</p>
        <ol>
          <li>Use <strong>Restore example</strong> (the target icon) if you’ve wandered away from Po-210.</li>
          <li>Open <strong>Appearance</strong> (the sliders icon). Set <strong>Depth</strong> to <strong>Excess (N − Z)</strong>, then close Appearance.</li>
          <li>Choose <strong>Electrons</strong> and select <strong>Periodic table</strong> to fold the chart. If space is tight, choose <strong>Explore</strong> to reveal the controls.</li>
        </ol>
        <p>Drag to rotate the table, or focus the chart and use Shift with the arrow keys. Look along the rows of cubes. The three nuclei line up across one period, with no step forwards or backwards along the depth axis.</p>
        <p>Our diagonal on the flat chart has become a line at constant depth in three dimensions. Try another ordinary alpha decay, such as uranium-238 to thorium-234. Can you see the same relationship?</p>`,
      prompt:'Choose Appearance → Depth → Excess (N − Z), then Electrons → Periodic table. Compare depths.'
    }
  ],
  beyond:`<p>One yellow arrow leaves Po-210 for Pb-206. Almost every decay produces lead-206 directly in its lowest energy state, the <strong>ground state</strong>.</p>
    <p>Occasionally the lead nucleus starts out excited. The ${reference(evaluation,'January 2025 evaluation')} in the Evaluated Nuclear Structure Data File (ENSDF) puts about <strong>0.00123%</strong> of decays into a level 803 kiloelectronvolts (keV) above the ground state. The nucleus then releases that extra energy, usually as a gamma ray.</p>
    <p>The Atlas groups these routes into the same arrow. To look inside it, try the decay scheme on page 2 of the evaluation. Evaluators compare measurements and report the best available values and their uncertainties.</p>`,
  reading:[
    {url:berkeley,title:'Alpha decay',source:'Lawrence Berkeley National Laboratory',level:'Introduction'},
    {url:college,title:'Nuclear decay and conservation laws',source:'OpenStax College Physics',level:'Textbook'},
    {url:reactions,title:'Nuclear reactions',source:'OpenStax University Physics',level:'Undergraduate textbook'},
    {url:evaluation,title:'Evaluated Po-210 alpha decay scheme',source:'National Nuclear Data Center',level:'Technical reference · PDF'}
  ]
}
