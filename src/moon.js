export const moon={
 id:'rescue',title:'Moon Bunny Rescue',friend:'Pogo',
 questions:[['Fly through rings','Follow the comet'],['Fix the rover','Give Pogo a ride'],[['Build a bridge','Take the tunnel'],['Wake the beacon','Follow the carrots']]],
 icons:[['⭕','☄️'],['🛞','🚀'],[['🌉','🔦'],['💡','🥕']]],
 endings:['The first moon bridge','A tunnel full of echoes','The lighthouse keeper','The carrot express'],
 start:`N room look|One night, Eli was looking at the Moon through his telescope when he saw two long ears. They belonged to a little rabbit in a space suit.
N room call|The rabbit was waving both paws. Then a voice came out of the radio on Eli’s robot, Bolt.
R radio sad|Hello? Can anybody hear me? I’m Pogo. My moon buggy lost a wheel. I can’t get home!
N radio look|Eli zoomed in. Sure enough, a little red buggy sat beside a rock. A wheel lay flat in the dust.
B room nod|Eli, we can help! You can be the pilot. I’ll be the spaceship.
N pad jet|Outside, Bolt folded his red nose down and tucked his arms in. Eli climbed into the little blue cockpit and buckled up.
B pad count|Ready, Captain Eli? Say it with me! Three... two... one... blast off!
N climb boost|Blue fire shot out of Bolt’s engines. Up they went, past the rooftops, through the clouds, and out into space.
N space coast|Behind them, Earth looked like a blue ball. Ahead of them was the Moon. Now, which way should they fly?
B space choose|Those glowing rings mark the way to the Moon. That little comet is going there too. Eli, which way shall we go?`,
 a:[`N rings boost|Eli steered straight through the first glowing ring. Ding! Each time they flew through a ring, it made a little sound.
B rings count|Help me count! One. Two. Three. Four. Five. Siiiiix... SEVEN!
N rings coast|The last ring was just wide enough for Bolt. His toes tickled the bottom and it went boing!
B approach laugh|Ha! Now I know what a doorbell sounds like when you ring it with your feet!`,
 `N comet boost|Eli steered after the little comet. It had a long blue tail that sparkled like a trail of tiny diamonds.
B comet drift|It’s going up! Now down! Whoa! Eli, I think this comet knows how to write!
N comet coast|The comet curled around once, then twice. It drew a six and a seven in the sky.
B approach laugh|Six, seven! Thanks for showing us the way, little comet. Look, there’s the Moon!`],
 middle:`N approach land|The Moon grew bigger and bigger. Eli spotted the red buggy beside a big round hole. And there was Pogo!
N crater land|Eli landed on a flat patch of dust. Out he climbed in his space suit. Bolt stood up and stretched his arms.
R crater bounce|You came! I’m so glad to see you! I’d give you a hug, but I seem to be going up!
N crater bounce|Pogo had jumped for joy. On the Moon, one little hop sent him way up high. Eli waited for him to float down.
R crater sad|I was driving home when my wheel came off. My house is on the other side of that big hole.
N wheel look|Eli looked at the wheel. It wasn’t broken. It just needed to go back on. Then he looked at Bolt’s two seats.
B wheel choose|We can fix Pogo’s buggy so he can drive home. Or I can turn into a ship and fly him home. What should we do, Eli?`,
 b:[`N wheel fix|Eli chose to fix the buggy. Bolt held it steady. Pogo rolled the wheel over to Eli, who pushed it onto the little black peg.
B wheel pop|Click! Let’s try it. Pogo, can you drive forward just a little bit?
N road drive|The buggy rolled forward. All four wheels turned. Pogo gave Eli a thumbs up and drove to the edge of the big hole.
R gap sad|Uh-oh. The road stops here! I can see my house, but the buggy can’t jump that far.
N gap look|Eli found a pile of long yellow bricks. They could make a bridge. Then Pogo pointed to a tunnel that went around the hole.
B gap choose|Eli, should we build a bridge across the hole, or drive through the tunnel with our lights on?`,
 `N crater jet|Eli chose to fly. Bolt turned back into a ship. Pogo put a little flag by his buggy so he could find it again tomorrow.
R seat laugh|My seat belt is on. Both paws are in. Both feet are in. Wait! Would somebody please fold my ears?
N lowfly boost|Eli helped Pogo tuck his ears in. They took off and flew across the big hole. Just then the sun sank behind a hill.
R dark sad|It’s so dark! My house has a light on the roof. If I press my little yellow button, it’ll turn on.
N dark look|Eli spotted something else below. A row of orange carrots glowed in the dark. Pogo had planted them all along his path.
B dark choose|Eli, should Pogo turn on the light on his roof, or shall we fly low and follow those glowing carrots?`],
 end:[`N bridge build|Eli laid a long yellow brick across the gap. Bolt laid one beside it. Then they added two more. Now the bridge was wide enough for the buggy.
R bridge drive|Here I go! Front wheels on. Back wheels on. Front wheels off. Back wheels off. I made it!
N porch wave|Pogo parked at his front door. Then another little buggy came across the bridge. It was his friend, bringing supper.
R porch laugh|Eli, you made a road for everybody! And just in time. My tummy was starting to eat my space suit.
N porch party|That night Pogo put a sign by the bridge. It said, Eli’s Bridge. And underneath, in tiny letters, No jumping required.`,
 `N tunnel drive|Bolt switched on his blue light. Eli walked beside the buggy as Pogo drove into the tunnel. The walls glittered with purple crystals.
R tunnel echo|Hello? Hello! Oh, it’s my echo. Let me try something. Pickles!
N tunnel echo|Pickles, pickles, pickles, called the tunnel. Pogo giggled all the way to the other end. They came out right beside his front door.
R porch laugh|I’m home! Eli, I used to be afraid of that tunnel. Now I know there’s a very silly voice in there. Mine!
N porch party|From then on, whenever Pogo missed Eli, he drove into the tunnel and called, Thank you, Eli! And the tunnel said it right back.`,
 `N beacon light|Pogo pressed his yellow button. A bright light blinked on, high above the hills. Eli turned the ship toward it.
B beacon coast|One long blink. Two short blinks. I see your house, Pogo. We’re coming in for a landing!
N porch land|They landed beside the front steps. Pogo hopped out and looked up at his little light. He had an idea.
R porch bounce|If I leave it on, other pilots can find their way, too. I’m going to be a lighthouse keeper!
N beaconEnd party|That night, as Eli flew back to Earth, he saw one long blink and two short ones. It was Pogo’s new way of saying good night.`,
 `N carrots drift|Eli flew down to the first glowing carrot. The next one pointed left. The next one pointed right. The last one pointed straight up!
R carrots laugh|That’s not an arrow. That’s my supper! Look behind it. There’s my house!
N garden land|Eli landed in the garden. Pogo hopped down and pulled up the biggest carrot. Under it were six little ones.
R garden bounce|Six little carrots and one big one. Seven! Take the big one home, Eli. You can see in the dark with it!
N roomEnd sleep|And that’s how Eli got the world’s first carrot night-light. It glowed beside his bed all night. In the morning, he ate it.`],
 memory:[`N chimes sleep|Back on Earth, Eli heard seven little dings outside his window. The rings were still glowing. Now he knew the way to visit Pogo whenever he wanted.`,`N heart sleep|Back on Earth, Eli looked out his window. The little comet had come to say goodbye. This time it drew a big, bright heart.`],
 finish:`N skyEnd sleep|And that was the end of Eli and Bolt’s moon rescue.`
}
