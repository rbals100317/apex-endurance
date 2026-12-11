// Display names only; vehicle performance and AI behaviour remain independent.
export const jpopDrivers=Object.freeze([
 '유우리','요네즈 켄시','Ado','Vaundy','시미즈 이요리','후지와라 사토시',
 '후지이 카제','아이묭','natori','타니 유우키','tuki.','ikura','오모리 모토키',
 '호시노 겐','오리사카 유타','스다 마사키','키타니 타츠야','Eve','TK','imase',
 'milet','Aimer','LiSA','suis','yama','Reol','Uru','유이','미와','오하라 사쿠라코',
 '우타다 히카루','시이나 링고','aiko','나카시마 미카','히라이 켄','하타 모토히로',
 '미우라 다이치','시미즈 쇼타','니시노 카나'
]);
export const driverName=id=>id===0?'YOU':jpopDrivers[id-1]??`드라이버 ${id}`;
