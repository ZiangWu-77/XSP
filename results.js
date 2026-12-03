const headers=['Model','Parameters','Recovery training','DPG','GenEval','LongText EN','LongText ZH','OneIG EN','OneIG ZH','B-VQA','UniDet','S-CoT'];
const results={
  h3:{name:'MiniMax-H3-Image',note:'H3 models use the official shared prompt expansion and six PDD steps at approximately 16 million pixels.',rows:[
    ['Original model','33B','—','85.5','0.827','0.979','0.963','0.541','0.503','0.724','0.496','79.5'],
    ['XSP-20B','20B','None','85.5','0.827','0.979','0.962','0.541','0.503','0.725','0.495','79.5'],
    ['XSP-16B','16B','None','85.6','0.836','0.976','0.963','0.538','0.500','0.723','0.496','79.5']
  ]},
  qwen:{name:'Qwen-Image 1.0',note:'Qwen evaluation uses 1328 × 1328 resolution and 50 steps. Baseline rows follow the comparisons reported in the paper; “Yes” denotes distillation and/or post-pruning fine-tuning.',rows:[
    ['Original model','20B','—','88.9','0.870','0.943','0.946','0.539','0.548','0.709','0.532','82.47'],
    ['PPCL','14B','Yes','87.9','0.847','0.929','0.946','0.536','0.538','0.750','0.524','82.15'],
    ['XSP-14B','14B','None','89.4','0.866','0.940','0.944','0.531','0.521','0.751','0.543','79.8'],
    ['PPCL','10B','Yes','81.7','0.784','0.871','0.885','0.485','0.501','0.701','0.499','79.24'],
    ['PPCL-FT','10B','Yes','86.7','0.828','0.902','0.931','0.499','0.519','0.715','0.515','81.33'],
    ['Amber-Image','10B','Yes','89.6','0.881','0.911','0.915','0.504','0.502','—','—','—'],
    ['XSP-10B','10B','None','88.4','0.847','0.938','0.948','0.535','0.519','0.741','0.551','79.77']
  ]}
};
