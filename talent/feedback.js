/* Priya and everything written about her is made up.
   {W:words} marks the words that belong to a pillar. A "-" after the letter marks something she could do better. */
const PILLARS = [
  {id: 'W', name: 'Works together', color: '#5a94ff', peers: 9},
  {id: 'Q', name: 'Delivers quality', color: '#e69f1c', peers: 10},
  {id: 'L', name: 'Leads others', color: '#fff0cf', peers: 6},
  {id: 'T', name: 'Builds trust', color: '#36c3cc', peers: 8},
  {id: 'K', name: 'Keeps learning', color: '#ffb11f', peers: 5},
  {id: 'A', name: 'Thinks ahead', color: '#bad2ff', peers: 7}
];
const NOTES = [
  'Priya {W:brought the finance and design teams together} when they disagreed on the client report. She {L:let each side explain, then wrote down one plan} that both agreed to. We {Q:finished two days early} because of it.',
  'The client workshop changed an hour before it started and Priya {T:stayed calm}. She {L:explained the new order clearly, gave everyone a role}, and {W:checked at the end that nobody was unsure} about the next step.',
  'Priya checks her work carefully and {Q:the numbers in the monthly pack are always right}. I would like her to {A-:share a first draft sooner}, because we often see problems only on the last day and then rush to fix them.',
  'Priya {W:helped two new people settle into the project}. She {L:sat with them each morning in the first week} and answered questions patiently. Next time she could {A-:plan their first tasks before they arrive}.',
  'The final presentation was {Q:clear and well made}. The risk with the supplier came up late, though. {A-:If Priya had raised it in the planning call}, we could have found another option without moving the date.',
  'Priya is {T:the person I go to} when two teams need to talk. She {W:listens, sums up what was said} and makes sure that everyone leaves with something to do. It made the launch week much easier for all of us.',
  'Our survey had mistakes in it the night before it went out. Priya {Q:found every one of them}, {W:stayed late with the data team} to fix them, and sent a short note so we all knew what had changed and why.',
  'Priya {K:asked to learn the new reporting tool} before anyone else had tried it. Two weeks later she {W:ran a short session for the rest of us}, and now the whole team uses it for the weekly numbers.',
  'When our manager was away, Priya {L:ran the team meetings for a month}. They started on time, everyone got to speak, and {Q:every action was written down and done} by the following week without any chasing.',
  'I gave Priya some difficult news about the budget and she {T:kept it private until we were ready}. She {W:helped me work out how to tell the team}, which made a hard conversation a lot kinder than I expected.',
  'The training guide Priya wrote is {Q:the clearest one we have}. She tested it on two people who had never used the system, {K:listened to where they got stuck}, and rewrote those pages before sharing it with everyone.',
  'Priya {W:worked with three countries on one report}, even though each wanted a different format. She {L:found a layout that suited all of them}, and it went to the directors {Q:without a single correction}.',
  'Priya {T:tells you honestly when something will not work}, and she does it kindly. In the March review she {L:asked each of us for one idea to fix the delay}, then helped us choose the one we could start that day.',
  'The client asked for changes late on a Friday. Priya {Q:delivered them on Monday exactly as promised}, and {T:the client now asks for her by name}. Her handover notes meant I could answer their questions too.',
  'Priya {W:noticed I was struggling with my part} and offered to go through it together. She did not take over. She {L:showed me how she would start} and let me finish it, so I could do the next one on my own.',
  'After the project closed, Priya {K:asked all of us what she could do better} and wrote the answers down. In the next project I saw her use two of them. {W:It made other people start asking too}, which helped the team.',
  'Priya {Q:keeps the project tracker accurate and easy to read}, {T:so I never have to ask where things are}. When two dates clashed in June, she {W:called both teams the same morning} and sorted it out in ten minutes.',
  'Priya {L:took charge of the office move} when nobody else wanted it. She split the work fairly, {W:thanked people by name}, and we were all working again by ten o’clock on the Monday {Q:with nothing missing}.',
  'Priya {T:does what she says she will do}. I have worked with her on four reports, and {Q:each one was complete, checked and on time}. She also explains her numbers simply, so my team can use them straight away.',
  'Priya {K:took a course on presenting} because she felt nervous speaking to large groups. The difference at the autumn meeting was easy to see. She then {W:helped two colleagues practise} for their own talks.'
];
