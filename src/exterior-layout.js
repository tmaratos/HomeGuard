export const EXTERIOR={minX:-18,maxX:18,minZ:-18,maxZ:22,frontGrade:-.72,roadGrade:-.9,backGrade:-2.665};
export const outsideHouse=(x,z)=>Math.abs(x)>=6||z>=4.5||z<=-4.5;
export function outdoorHeight(x,z){
 if(z>=16)return EXTERIOR.roadGrade;
 if(z<=-4.5)return EXTERIOR.backGrade;
 if(x>=6){return EXTERIOR.backGrade+(EXTERIOR.roadGrade-EXTERIOR.backGrade)*Math.max(0,Math.min(1,(z-4.5)/11.5));}
 if(z>=6)return EXTERIOR.frontGrade+(EXTERIOR.roadGrade-EXTERIOR.frontGrade)*Math.min(1,(z-6)/10);
 return EXTERIOR.backGrade+(EXTERIOR.frontGrade-EXTERIOR.backGrade)*Math.max(0,Math.min(1,(z+4.5)/10.5));
}
export function exteriorFootHeight(x,z,currentFeet){
 // Deck and porch remain elevated above the yard; stepping off them is blocked.
 if(x>=2&&x<=6&&z<=-4.3&&z>=-6.4&&currentFeet>-.3)return 0;
 if(x>=2.7&&x<=5.1&&z>=4.3&&z<=5.65&&currentFeet>-.3)return 0;
 if(x>=3.35&&x<=4.45&&z>5.65&&z<6.85)return -.18*Math.min(4,Math.floor((z-5.65)/.3)+1);
 return outdoorHeight(x,z);
}
