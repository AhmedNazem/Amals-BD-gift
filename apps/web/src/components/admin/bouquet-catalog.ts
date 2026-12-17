import type {NoteScene} from '@amal/shared/note-scenes';

// Flower centres, size, tilt and foreshortening, from back to front.
type Head = [number, number, number, number, number];
type Layers = [count:number, length:number, width:number, twist:number][];
type Arrangement = {
  name:string; ar:string;
  colors:[string,string,string,string];
  petal:string; rings:Layers; heads:Head[];
  vase:'jade'|'pearl'|'blue'|'wine';
  leaves:'willow'|'round'|'blade'|'twig';
  eye:number;
};

export const bouquets = {
  cosmos:{
    name:'Cosmos',ar:'زهور الكوزموس',vase:'pearl',leaves:'willow',eye:13,
    colors:['#fff9e1','#ffa18e','#d64a57','#702141'],
    petal:'M0 4C-14-15-41-57-36-88L-23-96L-14-91L-3-101L7-95L19-99L36-89Q40-45 0 4Z',
    rings:[[8,1,1.12,0]],heads:[[252,95,.63,14,.83],[119,138,.75,-23,.75],[329,186,.55,19,.85],[208,205,.94,-9,.95],[102,262,.44,27,.6]],
  },
  peony:{
    name:'Peonies',ar:'ورد الفاوانيا',vase:'jade',leaves:'round',eye:10,
    colors:['#fff4e1','#ffafbb','#db5479','#781e44'],
    petal:'M0 6C-15-11-72-49-54-84C-46-104-31-91-24-98C-5-111 2-93 20-97C66-108 75-40 0 6Z',
    rings:[[9,1,1,8],[8,.78,.84,-15],[7,.57,.72,12],[5,.36,.54,-24]],
    heads:[[105,151,.78,-26,.81],[308,119,.82,21,.78],[215,188,1.16,12,.9]],
  },
  magnolia:{
    name:'Magnolias',ar:'زهر المغنوليا',vase:'wine',leaves:'twig',eye:9,
    colors:['#fffefa','#fff7dc','#e6baad','#a05269'],
    petal:'M-2 9C-17-26-55-72-21-100Q36-109 30-68Q25-25-2 9Z',
    rings:[[6,1,1.18,-9],[4,.76,.94,25]],
    heads:[[308,80,.59,25,.64],[109,146,.9,-12,.76],[244,200,1.02,18,.79]],
  },
  tulip:{
    name:'Tulips',ar:'ورد التوليب',vase:'blue',leaves:'blade',eye:0,
    colors:['#fff0c8','#ff9989','#e33759','#751b40'],
    petal:'M0 2Q-62-4-34-107C-19-74 52-82 0 2Z',
    rings:[[1,1,1,0]],heads:[[244,138,1.02,8,1],[91,203,.82,-32,1],[322,207,.91,34,1],[166,238,1.08,-16,1],[256,269,.78,19,1]],
  },
  lily:{
    name:'Water lilies',ar:'زنابق الماء',vase:'jade',leaves:'blade',eye:16,
    colors:['#fffceb','#fce1eb','#dd8eb8','#8b365c'],
    petal:'M0 3C-59-35-9-84 0-107C12-77 49-24 0 3Z',
    rings:[[12,1,1,0],[10,.78,1,14],[8,.58,.82,-5]],
    heads:[[272,106,.83,13,.66],[121,174,.9,-14,.62],[247,228,1.08,-9,.73]],
  },
  poppy:{
    name:'Poppies',ar:'شقائق النعمان',vase:'pearl',leaves:'willow',eye:22,
    colors:['#ffc890','#ff7957','#d11f37','#471532'],
    petal:'M0 6C-55-8-92-67-51-87Q-42-105-17-95Q0-109 23-97C80-99 89-27 0 6Z',
    rings:[[4,1,1.35,0],[3,.77,1.08,21]],
    heads:[[128,106,.71,-14,.9],[288,142,.92,27,.76],[92,217,.5,-35,.59],[201,222,.9,-12,.96]],
  },
  sakura:{
    name:'Cherry blossoms',ar:'أزهار الكرز',vase:'blue',leaves:'twig',eye:12,
    colors:['#fffef3','#ffdfdf','#f494ac','#a2395c'],
    petal:'M0 4C-53-26-77-94-16-102L0-80L13-102C68-101 61-40 0 4Z',
    rings:[[5,1,1.12,0]],heads:[[313,64,.36,18,.9],[252,92,.42,-25,.86],[78,134,.4,14,.8],[328,146,.53,15,.93],[138,147,.62,-19,.94],[254,182,.48,7,.75],[193,207,.56,-6,.94],[104,226,.3,26,.75],[291,249,.29,-12,.9]],
  },
  daisy:{
    name:'Daisies',ar:'الأقحوان',vase:'jade',leaves:'round',eye:22,
    colors:['#ffffff','#fffdf2','#e3dac8','#c58c48'],
    petal:'M0 5C-9-17-23-105-6-98Q0-106 5-99C23-97 6-26 0 5Z',
    rings:[[17,1,.97,12],[13,.76,.96,-17]],
    heads:[[180,95,.7,-13,.9],[303,134,.68,19,.86],[100,181,.67,-34,.75],[269,230,.72,-16,.77],[167,228,.58,15,.9]],
  },
  anemone:{
    name:'Anemones',ar:'زهور الأنيمون',vase:'pearl',leaves:'round',eye:23,
    colors:['#fcf3ff','#d1b4f2','#9863ba','#32214b'],
    petal:'M0 4C-54-15-65-89-24-95Q5-109 36-88Q65-41 0 4Z',
    rings:[[7,1,1.12,10],[5,.73,.91,-18]],
    heads:[[261,109,.93,25,.85],[106,142,.72,-20,.85],[312,234,.53,28,.69],[175,218,.92,-10,.95]],
  },
  sunflower:{
    name:'Sunflowers',ar:'دوّار الشمس',vase:'wine',leaves:'round',eye:32,
    colors:['#fff6a4','#ffd052','#e78924','#683222'],
    petal:'M0 2C-6-33-32-79-2-104C-5-82 44-89 0 2Z',
    rings:[[20,1,.88,0],[17,.83,.78,14]],
    heads:[[285,131,.99,17,.92],[112,168,.82,-32,.78],[206,227,.76,9,.92]],
  },
} satisfies Record<string,Arrangement>;

export type Bouquet = keyof typeof bouquets;
export function arrangement(name:Bouquet):Arrangement {return bouquets[name];}

export const sceneBouquet:Record<NoteScene,Bouquet> = {
  dawn:'sunflower', lantern:'tulip', steps:'daisy', shelter:'magnolia', tide:'lily', constellation:'anemone',
  'sunlit-letter':'sunflower','rose-tea':'peony','conversation-book':'sakura','umbrella-bench':'poppy',
  'lily-pond':'lily','keepsake-locket':'anemone','drifting-kite':'cosmos','fountain-letter':'tulip',
  'opening-flower':'magnolia','curtain-window':'daisy','ribbon-parcel':'peony',songbird:'cosmos',
  'candle-paper':'tulip','warm-doorway':'sunflower',telescope:'anemone','paper-plane':'daisy',
  'travel-case':'poppy','bottle-message':'lily','blossom-arch':'sakura','music-box':'magnolia',
  'garden-bridge':'sakura',hammock:'daisy','moon-balcony':'lily','ribbon-bouquet':'tulip',
  'glass-prism':'anemone','wind-chimes':'cosmos','facing-chairs':'sunflower','velvet-heart':'poppy',
  'reading-lamp':'magnolia','letter-garland':'peony',
};
