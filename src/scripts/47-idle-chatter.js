/* Local presentation only: never writes to the authoritative game state. */
(function(){
  'use strict';
  const characters = Object.freeze({
    dylan:{name:'Dylan Kirby',portrait:'pfp/pfp29.png',file:'Dylan',extension:'ogg',ids:new Set(['29']),clips:[
      ['Far across the seas, in distant shores, the people of the world look upon our nation as the example to follow.','We are the bastion of democracy. We bear the banners of liberty. We are the defenders of freedom.','We are the hope for millions around the world.'],
      ['The torch may have been lit by the great deeds of our founding fathers... Jefferson, Washington, Adams...','but we are the sons and daughters of democracy, those who bear the torch passed down to us by our fathers, and their fathers father.'],
      ['What separates America from the other nations of the world? It is our trust in hope.','It is our everlasting belief that no matter our circumstances, no matter how grim things might seem,','that the people of this nation will persevere and prosper, always finding light at the end of the tunnel.'],
      ['We are not America because we are Black, white, Latino or Asian. Nor are we America because we are Christian, Muslim, Hindu or atheist.','We are America because we believe in freedom, liberty, and equality -','ideals laid down by our founding fathers, and carried tirelessly through the greatest and darkest days of our history.'],
      ['Men and women of America, come sit with me once more by the fireplace.','Let us talk not as president to citizen, or leader to follower - but as a brother to a brother, a friend to a friend.']
    ]},
    jeremiah:{name:'Jeremiah Jones',portrait:'pfp/pfp57.png',file:'Jeremiah',ids:new Set(['57']),clips:[
      ['Hidden within the snow dusted peaks of the Alpines, is a secret facility buried in the interior of an entire mountain -','there, the most brilliant minds of this age work tirelessly with the shared goal of protecting humanity against the Anomaly.'],
      ["I know this world better than anyone else. I've met with politicians, world leaders, businessmen, army generals, scientists, actors, all manner of great people.",'Behind closed doors, in my negotiations, I pull the strings to make ALPINE work.'],
      ['The men and women of ALPINE are unparalleled in their ability to solve the greatest scientific problems of this world.','I have no such abilities. But I do have my words, my person, my ability to recognize talent when I see it.'],
      ['ALPINE may be located in the Swiss Alps, but ALPINE is what it is today because of its connections to people around the world.','Even in the wastes of the Taklamakan or the deepest jungles of the Amazon, I know someone who can aid us in our mission.'],
      ["There came a point in my life, when I realized that my wealth was meaningless if I couldn't make a meaningful impact on the world that contributed to humanity.",'I took a gamble, a losing gamble at that, and decided to build a secret research facility deep within the Alpine Mountains.']
    ]},
    maria:{name:'Maria Song',portrait:'pfp/pfp61.png',file:'Maria',ids:new Set(['61']),clips:[
      ["Life in Pacifica was never easy for me. And I don't intend to make myself the type of person that makes it easy for others either.",'I keep to myself, which means I only owe to myself.'],
      ["Hey, let's not over complicate this. Practical and logical thinking gets you far in these seas.",'We can either do it my way, or we do it the hard way.'],
      ['No, the idea that everything has a price is an illusion. The true reality is that everything has a cost.','And the cost of my rifle runs high. But you won\'t find a better Cocana distributor or transporter anywhere west of the Lograna Channel.'],
      ['There is no question or debate about it. There is no one in Pacifica more accurate or more lethal with a Rifle than I,','and I\'ve won every sharpshooting contest that matters - the ones where across the alley, another man holds a rifle to your heart.'],
      ['Pacifica has many squabbles, whether between the outlying islands and Panacea, or between factions vying for control of the seas.','I choose to position myself right outside of it, close enough to reap the benefits but far enough to not be affiliated.']
    ]},
    heyward:{name:'Duncan Heyward',portrait:'pfp/pfp77.png',file:'Heyward',ids:new Set(['77']),clips:[
      ['I was there when the Great Calamity happened.','I was there, five hundred years ago, when the world I knew was rent asundered and turned into dust because of the greed of human ambition.'],
      ['I understand your pain. I understand the betrayal you feel.','But you cannot possibly imagine the truth of this world, the actions that must be taken, the sacrifices that must be made so that the world that you and I know is protected.'],
      ['Five hundred years ago, across the horizon, there used to be lands as vast as the seas itself -','a land filled with deserts, forests, mountains, plains, and hills, a land of countless great civilizations and cultures.','Now, there is nothing but an unending wasteland.'],
      ['During the Age of Ash, over four hundred years ago, I guided the people of Colombo across the seas to Panacea -','Those who wanted a better life, those who wanted a new opportunity, became the founders of Pacifica.'],
      ['Every day, every hour, every minute I make a difficult decision.','It is a choice engraved with the blood of thousands, and yet I must remain steadfast.','The Great Calamity... it must never happen again.']
    ]},
    rivera:{name:'Rivera',portrait:'pfp/pfp51.png',file:'Rivera',ids:new Set(['51']),clips:[
      ['I am a simple man in a complex world.','But I will everything in my power to make any difference I can.','Jorge Alvarez, I will follow you.'],
      ['When my wife died years ago, I thought I would not have the strength to go on.','But thanks to my daughter, I have found that strength.'],
      ['It pains me to leave my daughter behind.','But it is so that no one else in the world will ever have to experience this same dilemna ever again.'],
      ["Sofia, it's okay to go out and play with your friends,", "but make sure you do your homework first and don't get lost.", "But remember, above else, be sure to come home for dinner on time - I'm making your favorite papayas!"],
      ['My daughter is the star of my world - it is difficult for me to leave her behind,','for she is the only thing I have left in this world.','Though sometimes I wonder, what am I without her? Is there anything left of me?']
    ]},
    bobby:{name:'Bobby Jones',portrait:'pfp/pfp55.png',file:'Bobby',ids:new Set(['55']),clips:[
      ['Within my cosmic locks, are entire stars and galaxies embedded within.','A fountain of golden stardust, an endless tapestry containing the birth and death of infinite universes.'],
      ['No mortal can gaze upon my form and comprehend it -','the pure divinity of my cosmic figure would rupture the very atoms of your physical existence.'],
      ['In the Third Reckoning, thousands of eons past, I brought low the cosmic horror Szecicine -','our battle was fought over the course of countless millennia, across the expanse of ten thousand universes.'],
      ['My domain is that of this universe - I am the ruler of stars, galaxies, and clusters,','the protector and warrior of all creation.','I serve the divine entity Cosmic GF, and my son, Juan Carlos, protects the world of the living.'],
      ["Behold, wretched demon of the Outer Realms, gaze upon my ultimate move!", "Chasm of Singularity, Shattered Dimensional Fracture, Aether's Final Oblivion!!!"]
    ]},
    lydia:{name:'Lydia',portrait:'pfp/pfp56.png',file:'Lydia',ids:new Set(['56']),clips:[
      ['This is actual bullshit!','Why do I get the lame talking floating sword that follows me everywhere I go,including when I shower,','and you get the awesome matter altering atomic manipulation ability!!! What the fuck!!'],
      ["You're telling me... that you are the same guy who wrote an entire book on sharing shit?", "Hypocritical asshole. I'm not going to let some buff, shirtless, tantrum throwing apparition of Karl Marx",'get between me and Croads chocolate chip cookies before my cs61a class!'],
      ['The homeless people. The tweakers. The shitty dining hall food. The cutthroatedness.','The club applications. The grade deflation. The chopped guys. The immense class sizes...','if only these were the only things I had to worry about.'],
      ['Do you ever get this strange feeling from inside Evans Hall?','When I get close, I am filled with an ancient dread,','as if there is a great evil being harbored within its winding labyrinths.'],
      ['So, why exactly is it that students who touch the 4.0 seal end up not being able to get a 4.0 GPA?','Follow up question - How mentally traumatizing do you think it is','to see your GBO Leader get decapitated by a giant Crayfish from Strawberry Creek?']
    ]},
    chingachlook:{name:'Chingachlook',portrait:'pfp/pfp45.png',file:'Chingachlook',ids:new Set(['45']),clips:[
      ['Great Spirit, Maker of All Life.','A warrior goes to you swift and straight as an arrow shot into the sun.','Welcome him and let him take his place at the council fire of my people.','He is Uncas, my son.'],
      ['The frontier moves with the sun and pushes the Red Man of these wilderness forests in front of it','until one day there will be nowhere left.','Then our race will be no more, or be not us.'],
      ['There is no future for someone like me.','There are no more paths to walk, no more stories to tell.','I hold onto my heritage, the traditions of my people, because I am the last of my kind.','If I die, then the Mohicans will die with me.'],
      ['Look upon the sky - the Running Deer, as swift as the wind, is visible tonight.','And look besides him, to the east - you can see the Leaping Salmon.','Across the vast prarie and trickling river, these animals run free, unbothered by the threat of the hunt.'],
      ['My son may have fallen years ago, but I still carry his axe besides me, so that his spirit may never be lost.','I know that even in this foreign wilderness, he and his ancestors still watch over me,','guiding me along my final journey.']
    ]},
    phil:{name:'Phil',portrait:'pfp/pfp46.png',file:'Phil',ids:new Set(['46']),clips:[
      ["It doesn't matter if it's Moloch, Baal, Satan, Barack Obama, or Mason Russell-",'there is no greater evil, no greater malice, no greater depravity in an infinite amount of eons of the universe,','than the 115 IQ rock climbing matcha drinking midwits who work in this financial firm.'],
      ["REAL feudalism hasn't been tried before -",'if you look here in my monarchist manifesto, you would see exactly what I\'m talking about.','Mrs. Stroschneider from high school even thought I made a convincing argument.'],
      ['We should all lament what our universities have become -','putrid farms for corporate advancement, stinking of upper middle class students who used ChatGPT and exaggerated resumes to buy their way in.','What happened to the love of learning?'],
      ['ARE YOU HAPPY? IS THIS WHAT YOU WANTED?','I DARE YOU TO CALL ME A BLACK HOLE ONE MORE TIME,','SEE WHAT HAPPENS, YOU SOCIOPATHIC LITTLE SHUT'],
      ['In the most respectful way possible,','I hope all of the subhumans who work in corporate finance have their bones grinded into dust under a hydraulic press.','They contribute nothing to society, and get paid hundreds of thousands a year','to let Claude make pretty colors on a computer app for eight hours straight.']
    ]},
    mark:{name:'Mark Kemper',portrait:'pfp/pfp43.png',file:'Mark',ids:new Set(['43']),clips:[
      ['Howard... take a fucking log and swallow it and fucking choke.'],
      ['I think this whole "back Israel no matter what" thing actually isn\'t good for our country.',"Now, I'm not antisemitic, I have Jewish friends, like Dylan.",'Well, sometimes he really gets on my nerves.','Like sometimes he gets a little too Jewish, you know?'],
      ["After I'm done pounding your face to a pulp with my bare hands,",'I think I\'m going to take a nap, hit the gym, take a nap, eat some Indian food, and suffer terrible indigestion.','Ahh, what a perfect day.'],
      ["Johnny Cash is God's greatest gift this past century.",'His iconic, deep baritone, his emotional themes, the weight he puts into every line.',"It's all so moving... Huh? What do you mean all his songs are stolen?"],
      ["What year was it again? 1914?","Didn't the South rise up against the North in the Civil War to eradicate the Jews from Europe during that time?"]
    ]},
    isaac:{name:'Isaac Perez',portrait:'pfp/pfp22.png',file:'Isaac',ids:new Set(['22']),clips:[
      ['The unfortunate reality is that infinite energy is not necessarily infinite energy for the masses -','it becomes a tool used by those in power to improve their own selfish positions.'],
      ['Look at the diagnostic feeds—alpha heating has completely taken over and Q is climbing past fifteen.','The external heaters are totally throttled down, but the confinement is holding;','we have a self-sustaining burning plasma.'],
      ["We're dealing with severe anomalous transport in the scrape-off layer,",'and the resulting edge-localized modes are threatening a catastrophic plasma disruption.',"If we can't mitigate these magnetohydrodynamic instabilities,",'the heat flux will completely erode the divertor armor.'],
      ["I'm not the head scientist of ALPINE because I know the most or am the smartest.","It's because I understand that the key to discovery is collaboration and humility."],
      ['No achievement is solely my own -','it is built on the backs of the great scientific minds of past and present.','May the lord continue to bless the path of discovery.']
    ]},
    jake:{name:'Jake',portrait:'pfp/pfp38.png',file:'Jake',ids:new Set(['38']),clips:[
      ['My name is Jake, my likes include Heroes, being fat, gay sex and hot men.','I hope I can be a good husband to a loving man.','Also I work at Del Taco and wish I was Mexican. I love Jimmy.'],
      ["Oh so you don't like watching me play Star of Providence?","Would you prefer it if you watched me make love to your sister instead,","burying her underneath the rolls of my stomach?"],
      ['Where is my goth, short hair, tomboy, small feet, Winco, King Gizzard, munchie meal, skater, asian girlfriend,','who I have to beg to physically pleasure me?'],
      ['Besides jacking off to tomboys and being fat, my favorite thing to do is to be playing video games with my friends,','leave to go use the bathroom, never come back,','and keep them waiting for hours with no indication.'],
      ['If you put a gun to my head and asked for me to choose between never eating a Munchie Meal from Jack in the Box ever again','or to accept that the Clockwork God cannot exist,','I will take the gun and blow my brains out immediately.']
    ]},
    juan:{name:'Juan Carlos',portrait:'pfp/pfp39.png',file:'Juan',ids:new Set(['39']),clips:[
      ['Stand behind me, my brothers and sisters of Costa Rica.','Gaze upon my unparalleled divinity, and be inspired!'],
      ['Down with the bird cult. Down with MINAE.','Down with Makenna. Down with Mimi, and all the misery that she\'s caused!'],
      ['Mimi is not what she seems. On the outside, is a regular bird.','But she is the fury of the nebula - she is the destruction of cosmos, of stars, of galaxies -','we must see to her defeat, else we risk the destruction all that we know!'],
      ['I am no mere mortal. I am the brother to Bobby Jones, Providence of the Cosmos.','I was born in the heart of a supernova.','My galactic flail, holds the core of an infinitely collapsing neutron star. Makenna cannot defeat me.'],
      ["Makenna's Bird Cult is divorced from the concept of true divinity.",'There is no god in such simple creatures,','There is no rationality behind behind her deluded cult of personality.']
    ]},
    chris:{name:'Christopher Erbs',portrait:'pfp/pfp40.png',file:'Chris',ids:new Set(['40']),clips:[
      ["People ask me, why do we patrol the wastes of Temecula, fighting zombie hordes?","I then ask them, what's the alternative? Hiding behind a wall like a sitting duck?"],
      ["Just like everyone else, I've lost my parents.","But I've also lost a many good men along the way. And yet we must march on, no?"],
      ["If you're resourceful enough, anything can become useful.",'Here in the wastes, the outside body of cars can be perfectly molded into a set of armor -',"that's what the kids at Great Oak do.",'And look, road signs are everywhere - they make the perfect shield.'],
      ['Pechanga...Pechanga has fallen. My old home... the parks I used to go to...','the walks I used to take with Daisy... all of it... it is completely overrun now...', 'Those zombies!... we will take it back one day...'],
      ['Brawler Company! Hold up your shields, fasten your weapons.','The students of Great Oak, our home, our comrades, are surrounded on all sides by miles of zombie hordes!','We must liberate them! We must break the siege!','Prepare to charge, show no mercy, and break their lines!']
    ]},
    jimmy:{name:'Jimmy',portrait:'pfp/pfp41.png',file:'Jimmy',ids:new Set(['41']),clips:[
      ['Within the depths of my unloving heart, burns a blazing fire -','The fire of incel rage!'],
      ['The establishment is out to get me - They keep sending me government agents to try to turn me,','because they know just how dangerous I can be, but I know the truth!',"All of them are foids! All of them pretend to care about me, but it's all a psyop!"],
      ['These foids would never understand the frighteningly complex inner world that I harbor.','Do they know about HOI4 space marines? NO.','Do they know how to find a sword shrine in Terraria? NO.','They are clueless people, and all they care about is hypergamy!'],
      ['I call upon the powers of incel past, incel present, and incel future to aid me in this defining moment!','May all those who have, do, and ever will feel incelic fury strike down the evil foid in front of me!'],
      ['In the depths of foidal hypergamy, there is an incel shackled to the earth.','He is the first incel, the true incel, and he has been filled with an unspeakable rage.','His wrath, his fury, his unparalleled desire to destroy foids -','his coming will bring true inceldom into this hypergamous world.']
    ]},
    santiago:{"name":"Santiago","portrait":"pfp/pfp30.png","file":"Santiago","clips":[["Your defiance is charming - I'm almost tempted to keep you alive.","But I do not take lightly to treason and disobedience.","Throw him overboard."],["I have no pity for who oppose me.","But I do have pity for those who may still be useful."],["I have many enemies.","But many of my enemies also have their own enemies.","The best thing to do is to let them clash with each other in the meantime."],["They don't call me \"El Matador del Mares\" because I kill people.","No, they call me \"El Matador\" because I kill people, and then I kill anyone who may have been allied with them, in one way or another."],["I hold many grudges.","But there is one grudge in particular that I've dedicated the entirety of my life to..."]],ids:new Set(["30"])},
    rozsi:{"name":"Rozsi Szocs","portrait":"pfp/pfp34.png","file":"Rozsi","clips":[["I want Hungarian schoolchildren across the nation, to feel the same joy I felt, when I picked up my first history book as a child."],["We are not true citizens of the country unless we are properly educated on what our nation is, where it came from, and what it could become"],["The future of our country lies with its ability to educate the population.","Already, under my sister and I, we have propelled Hungarian Education as the model to emulate across the world."],["I could not rule this country without my sister.","She knows me well, I know her well.","We cover each other weaknesses, and support each others strengths."],["Every day spent not reading a book, is a day spent as if you are dead."]],ids:new Set(["34"])},
    alexander:{"name":"Alexander the Magnificient","portrait":"pfp/pfp35.png","file":"Alexander","clips":[["That age may be over, of when kings used to fight their own battles - but here I stand, as a testament to that glorious tradition!"],["Athenians!","Macedonians!","Thracians!","Spartans!","Epirots!","Let us show them what it means to be Greek!","Let us show them the meaning of  a Hellenic Age!"],["I am not Alexander the Great.","I am not his cousin, his son, or even his grandson.","I am Alexander the Magnificient, and I will be Alexander the Magnificient untill I die!"],["A golden sun rises behind me.","The men of my nation stands beside me, at the ready.","I hold a bronze shield, and the spear of noble warriors that came before me.","On this day, on this battlefield, you will be defeated!"],["This is a war you cannot win.","We will fight, we will die, we will march to the ends of the world to defeat you!"]],ids:new Set(["35"])},
    marie:{"name":"Marie L'amboure","portrait":"pfp/pfp36.png","file":"Marie","clips":[["I am certain the Maginot will hold against the Soviet and German advance.","The French people today are unlike their ancestors in previous conflicts - they are fiercer, they are stronger, and most of all, they are ready to prove their point."],["Hahaha, do not bother me the trivialities of my political opponent.","Their voice is so meager, so frail, I cannot hear it over the sound of my own footsteps."],["Make no mistake about it.","Not only will never reach Paris, but even if Paris fell, I am not surrendering the French Nation.","I will not surrender even if all of France is taken, or if even all of her posessions across the sea are taken.","We will never surrender."],["I'm not sure my political opponent is even tall enough to speak to me eye to eye - isn't he like 168cm?","These days, that's a little short!","I better take off my shoes to speak to him, no?","I don't want to be mistaken around children."],["Denigrating your political opponent, insulting them, digging up their old dirt- this has been the way of winning politics for decades now.","To bury your head in the sand and pretend that this isn't true is delusion."]],ids:new Set(["36"])},

    kvetka:{name:"Květka Svoboda",portrait:"pfp/pfp19.png",ids:new Set(["19"]),file:"Kvetka",
      clips:[["I may be the queen of Czechoslovakia, but I like to think I'm still a young girl at heart,","Picking snow-tipped flowers in the Carpathian mountains."],["If you were to ask me, whether I like being Queen of Czechoslovakia or being a","college student better, it's a pretty obvious decision.","After all, monarchies don't have midterms!"],["My siblings in Poland and Hungary have their own idea of what's the best for economic","Growth in their nations.","But Czechoslovakia has always been a land of winding rivers and picturesque woods -","I'm not going to spoil Bohemia with factories."],["I used to hate the idea of being a politician.","But I realize now, it's not so bad when the entire nation universally adores you."],["My favorite part of the day is the part where I wake up, walk up to my window,","And get thrown out by Slovakian secessionists."]]
    },
    henry:{name:"Henry Dong",portrait:"pfp/pfp21.png",ids:new Set(["21"]),file:"Henry",
      clips:[["The Comintern of the 20th century collapsed because it was run by incompetent tyrants.","We have learned that lesson.","Power belongs in the hands of the people—and nowhere else."],["We are surrounded on all sides by enemies - the wretched Europeans,","Who seek to destroy our ideals, the Chinese, who are no longer sympathetic to our cause,","And the Americans, who foolishly believe they understand what true freedom is."],["I've tried to negotiate with the leaders of the Free World - but every attempt I made","At diplomacy was met with hostility.","We should have coexisted.","But instead they are afraid of us, and look to squash us at any moment of weakness."],["The oligarchs of this country have poisoned us for far too long.","Let us march upon their strongholds, let us rally our fellow countrymen,","And let us fight a glorious battle, to see to their demise!"],["We are a people borne of hardship.","The vast emptiness of the Siberian Forest - it is representative of our ability to","Persevere no matter how harsh our circumstances.","The people of the wider world fear us - we are the winter, we are the storm,","We are the endless and undying."]]
    },
    kazumi:{name:"Kazumi",portrait:"pfp/pfp27.png",ids:new Set(["27"]),file:"Kazumi",
      clips:[["From what I understand, the humans of the old age used to ride on giant birds,","The size of 100 people, in order to travel vast distances across the land."],["I-I don't remember much of my past.","It's not even that it's blurry - it's just a vast emptiness.","There is nothing there."],["Our entire world is Caribbea and Colombo...","But these books, they speak of so many places, so many different people and cultures.","Just how small is our corner of the world?"],["Anicka!","We have to go north, to Caribbea - I've heard rumors that in a vast city by the sea,","They have hundreds of libraries,","Containing an unfathomable amount of books from the Old Age!","Please, we have to go!"],["No, Anicka, your eyes are like the sea.","But it is not destruction.","It is not calamity.","It is not death.","It is beauty.","It is the beauty of the waves and wind, the blue horizon and the peaceful calm."]]
    },
    alondra:{name:"Alondra Hopkins",portrait:"pfp/pfp14.png",ids:new Set(["14"]),file:"Alondra",
      clips:[["They're afraid of me. They always are.","Still, they've got nowhere to run."],["Whether they bring five, fifty, or five hundred men,","They have no hope of defeating me!"],["Ironic, isn't it?","It is the point of my spear that brought peace to Pacifica.","I ended the Fifth Warring. I brought low the Three Pirate Lords.","I ended the factional warfare that plagued our seas."],["In my youth, I was a very different person.","I wielded my spear because I saw no other path.","Now, I wield the spear because there is only one path for me:","The path of justice and redemption."],["Don't make me laugh.","Swords are hardly practical weapons.","Why would I use something slower and with less reach?","Perforating your opponent with several quick thrusts","Is the most efficient way of incapacitating someone."]]
    },
    zsofia:{name:"Zsofia Szocs",portrait:"pfp/pfp15.png",ids:new Set(["15"]),file:"Zsofia",
      clips:[["Picnics on the Danube!","It's quite the lovely experience, though better with a date."],["All this talk about who's actually in charge","And who's just the figurehead is sickening.","Rozsi is not above I, and I am not above Rozsi."],["This is a war we must fight.","The Hungarian heartland must be defended against the Comintern,","And I will not sit and idly watch","Our country fall into the hands of a dictatorship!"],["Standing idle while your country is in danger","Is the worst sin you can commit as a world leader.","We have a responsibility to our people, to our nation.","Felicyta, have you gone mad?"],["I enjoy visiting the Parliament building.","I recall my days here as a college student,","Watching videos of Viktor Orbán on my phone","And complaining about him loudly.","I was kicked out a few times."]]
    },
    carolyn:{name:"Carolyn",portrait:"pfp/pfp17.png",ids:new Set(["17"]),file:"Carolyn",
      clips:[["Umm, yeah, I'm flattered you're asking me out,","But I d-don't think it'll, umm, work between us.","B-between you and me, there's a chance that if you touch me,","Every atom in your body, umm, will be converted into antimatter."],["Yeah, ugh, hi. So, before I b-buy this milk tea,","I-is it okay for me to get a replacement","If, umm, it loses all s-semblance of its atomic structure","And b-becomes a completely new item?","T-that has a habit of happening around me."],["Why would I go out and party with random people I've never met before,","When I can sit at home and talk to these VTubers,","Which I've developed a parasocial relationship with,","Over the course of the last several years?"],["W-why give the shy girl the ability","To d-deconstruct all matter of physical e-existence?","I just want to sit at home all day and p-play video games."],["I-I was always pretty good at physics,","But I'm not going to lie, the ability to be able","To perfectly comprehend all of p-physical existence","Down to a s-subatomic level helps."]]
    },
    howard:{name:"Howard", portrait:'pfp/pfp3.png', ids:new Set(['03']), file:'Howard',
      clips:[["Moffitt Library… My only one true love.","She is my life, my soul, my entire existence."],["Just… Don’t waste your money?","Everyone thinks you need to make triple digits","With computer science income just to live in the Bay…","I don’t get what you guys are buying."],["Oh my God, my life is so hard.","I have to go out and play tag with kids during recess.","I have to have three hours of free time during work every day.","I have to go to Tokyo every week and have fun.","Life sucks!"],["Just play my card game! It’s been weeks!","Every time I try to get people online to play,","It feels like it’s pulling teeth."],["Hmm… You know, that tree over there?","It kind of reminds me of that one time in AOT","When there was a tree."]]
    },
    maja:{name:"Maja Kaminska", portrait:'pfp/pfp7.png', ids:new Set(['07']), file:'Maja',
      clips:[["Atop the shoulders of my German grenadiers…","I can observe the entire battlefield!"],["No way! They chose not to surrender to me immediately?","Who does this lowly Russian four-star general think he is?"],["Oh, don’t you worry your pretty little face one bit.","My tanks will see to your swift and monumental defeat."],["Next time you get into contact with the quartermaster…","Make sure my victory party has PURPLE ribbons, not pink ones!"],["Hehehehe… By adopting a defense in depth,","My opponent has already accepted his utter defeat!"]]
    },
    lina:{name:"Lina", portrait:'pfp/pfp8.png', ids:new Set(['08']), file:'Lina',
      clips:[["I used to be such a femcel, bro…","Like, I was homeschooled","And basically had no social interaction with anyone.","So, like, I low-key was autistic."],["No, no, no, no! Please don’t leave me!","You’re too pretty and nonchalant.","My heart skipped a beat when I saw you."],["This is low-key cooked, bro.","Like, I don’t know…","I might be too socially unadjusted for this. Hehehe."],["What makes you think I'm a lame weirdo weeb?","Oh… you saw that picture of me in high school with the katana?","And you found my Reddit account…?","B-but at least I'm half Japanese!","It's not that bad, right?"],["My romantic life is not that embarrassing!","I mean, if you ignore the fact my first girlfriend was chopped,","That I only held hands with my first boyfriend,","And that I was almost too femcel-pilled to even talk to my crush,","Then it's perfectly normal!"]]
    },
    anne:{name:"Anne Stone", portrait:'pfp/pfp11.png', ids:new Set(['11']), file:'Anne',
      clips:[["The power of the Guatameliano elite","Comes from their fishing industry.","There’s no telling what would happen","If we were to build a dam upstream,","Disguised as a development project."],["You call it coercion","Because you’re too unintelligent to recognize nuance.","I call it strategic diplomacy","Because I’m the one controlling the nuance."],["My sincere apologies.","I was not aware that the magistrate’s office in this county","Would be completely devoid of intelligent life."],["If we work together, we can resolve any issue that comes our way.","There is much to be gained from our partnership,","Given, of course, that we retain the ability to chart the course."],["We’re not so different, really, the two of us.","We are both warriors, after all.","You wage a ruthless war on the high seas,","While I conduct delicate battles in the chamber of politics.","In both cases, they are a matter of life and death."]]
    },
    makenna:{name:"Makenna", portrait:'pfp/pfp12.png', ids:new Set(['12']), file:'Makenna',
      clips:[["When I grow up, I want to establish","My own bird sanctuary in Costa Rica.","I will even make Mimi the face of my sanctuary’s logo!"],["Every time I pull up the news,","All I see are horrific news of birds being abused","All around the world.","When I grow up, I will bring them to justice."],["It is a shame about Juan Carlos.","I had half liked him at the time.","But… Any harm dealt upon birds cannot be ignored."],["Mimi soars high above the canopies","Of Costa Rica’s beautiful rainforests, as she should.","But not all birds in the world get such opportunity."],["I cannot go back to the United States anymore.","There are still so many birds to save in Costa Rica,","So much rainforest to preserve."]]
    },
    johnathan:{name:"Johnathan Kirby", portrait:'pfp/pfp13.png', ids:new Set(['13']), file:'Johnathan',
      clips:[["The sons and daughters of the United Kingdom","Shall stand together once more.","We are bound by our shared history,","Our shared struggles, and our shared blood."],["The Free World stands on principles","Of democracy, liberty, and equality.","Our ideals are not backed by guns and weaponry,","But our hearts and shared vision."],["Thousands of Australians have fought, struggled,","And gave their lives for decades in all corners of the world—","Europe, Africa, the Pacific, Asia.","Duty once more calls our nation to fight for a worthy cause…"],["I still remember my childhood in Santa Barbara.","I remember playing on the beach with my sister, Marie.","We used to talk about the future,","What we would do to make sure that we steer our own courses.","Now, we steer the course of entire nations…"],["The world is a dangerous place.","Sometimes, I can’t help but think—","What good will this war do for Australia?","For the world at large?","Is this charter a mistake?"]]
    },
    anicka:{
      name:'Anicka Konvicka', portrait:'pfp/pfp2.png', ids:new Set(['02']), file:'Anicka',
      clips:[
        ['I used to play on the shores of the sea when I was young.', 'I collected seashells, built sandcastles, and watched the sun fall beneath the waves.', 'A lot of time has passed since then.'],
        ['In another time, in another place, these seas were once called Pacifique'],
        ['I wonder what lies beyond that horizon.'],
        ['Kalamitas is the name given to the western seas by the people of Colombo.', 'It stands for destruction and death.', 'But do you not think it could mean something else?'],
        ['I know that somewhere in the Western Seas, Kazumi is there, waiting for me.', "I'll find her, I'll bring her back.", "I won't let the seas take my family away from me ever again."]
      ]
    },
    aliBraveHorizons:{name:'Ali',portrait:'pfp/pfp103.png',ids:new Set(['bh03']),file:'Ali',clips:[["You see, strong durability has practical applications because you can at least test weaponry against it and measure its effectiveness.","But being completely invincible means that everything just has no effect on you..."],["I've considered being a superhero. But what kind of superhero can't even walk up four flights of stairs without having to pause and take a break?"],["I try not to, but yes, I have a body count. Let's just say there was a Russian tank that fired a terribly unlucky shell that ricocheted perfectly backwards..."],["I mean, it's a decent power, but overall kind of boring, no? People get tired of watching nothing happen to you very quickly."],["I didn't always know I was invincible. It took an Israeli missile leaving a fifty meter crater around me to realize something was up."]]},
    anickaBraveHorizons:{name:'Anicka Konvicka (Voyager)',portrait:'pfp/pfp101.png',ids:new Set(['bh01']),file:'BhAnicka',clips:[["Through vicious storms, through the darkest nights, through passages never seen before by man, I will not stop until I reach the ends of the world."],["At first I thought the people of Pacifica were truly free, able to sail the waves and follow the wind to wherever they please.","But now I see that they suffer, just like the people of Colombo. Grievances are a fact of life."],["Sometimes I doubt whether or not I truly want to settle down. The more I sail, the more free I feel.","The crashing of waves, the wind in my sails, the tapestry of stars above—perhaps a life drifting with the sea isn't so bad."],["To me, the path is now clear. The stars are my guide, and my destiny is the one that I will steer for myself.","The Heart of the Sea—I will use it for the good of Pacifica."],["The thing is, I don't have a plan. All I know is that I will sail forward and never look back.","Maybe in one week, maybe in one month, maybe in one year, I will figure out where to go. But for now, I must discover my way forward—the only way forward."]]},
    anickaSelva:{name:'Anicka Konvicka (Selva Island)',portrait:'pfp/pfp104.png',ids:new Set(['bh04']),file:'SelvaAnicka',clips:[["All of the war, all of the death in Pacifica. He had the power to stop it, but he did not.","So now it is my turn. It is my turn to help those who are suffering. It is my turn to find my own way forward. The seas are mine to command."],["They... they deserved it. They killed people who helped me. They killed innocents, they killed children. So many dead... there are too many dead."],["Richard... Richard Fleur. He's evil. H-he's evil. H-he's the one who made me do this.","The Selva Islands... the S-selva Islands... it's all gone now. The waves, they came crashing down... the waves... crashing..."],["H-how could I just stand there and watch Richard Fleur wage war across Pacifica, killing hundreds every day?","The Heart of the Sea, the H-heart of the Sea... I c-could use it to end him! I should use it to end him forever..."],["The H-heart of the Sea... it was just a gift from my father. I-I had no idea what it could do... the destruction it could cause.","This entire t-time... the seas... the s-seas... the seas are neither calm, freedom, nor destruction. The seas are ambivalent. They are ambivalent to all the suffering in the world."]]},
    rozsiZsofia:{name:'Rozsi and Zsofia',portrait:'pfp/pfp99.png',speakerPortraits:{rozsi:'pfp/pfp99.png',zsofia:'pfp/pfp99.png'},speakerCrops:{rozsi:'right',zsofia:'left'},speakerNames:{rozsi:'Rozsi Szocs (Youth)',zsofia:'Zsofia Szocs (Youth)'},ids:new Set(['99']),file:'RozsiZsofia',clipNumbers:[3,4,5],clips:[[{"speaker":"rozsi","text":"You know, I just came to the realization that we will probably have to be together for the next decade at least..."},{"speaker":"zsofia","text":"Maybe you should convince Father to let you go to America instead."},{"speaker":"rozsi","text":"Maybe, but I don't know what's worse, being in a mass shooting or living with you."},{"speaker":"zsofia","text":"Eh, I'd rather live with you."}],[{"speaker":"zsofia","text":"Do you ever get bored of reading books and swinging around that ridiculous sword of yours?"},{"speaker":"rozsi","text":"Depends. Do you ever get sick of staring at your face all day in the mirror?"}],[{"speaker":"zsofia","text":"Let's make a deal. You give me your pancakes for today, and I will give you my pancakes for the next two days."},{"speaker":"rozsi","text":"This sounds too good to be true. You must know something, or did something..."},{"speaker":"zsofia","text":"I don't know. Would I be the sister you know if I didn't try to scam you?"},{"speaker":"rozsi","text":"Ah, I see. You saw that there was almost no more flour left in the bag, so there wouldn't be pancakes anyway for the next few days..."}]]},
    taylor:{name:'Taylor',portrait:'pfp/pfp105.png',file:'Taylor',ids:new Set(['bh05']),clips:[
      ['The key to espionage is to not stand out: hoodies, slacks, chewing gum, earphones, and a face that makes it look like you hate your life.', 'That is the key to being a world-class secret agent.'],
      ['Give me enough time, and I can turn anyone off the streets of San Francisco into a runway supermodel.', 'They would be worthy of making morning routine reels on Instagram.'],
      ["Trust me, spend four hours with me in my studio salon, and afterwards you'll have body dysmorphia for the rest of your life.", "I know exactly how to make everyone's features pop!"],
      ['I once disguised myself as the sister of a North Korean dictator, purposefully making public appearances to plant seeds of doubt about the regime.', 'As for the sister, I had to make sure she passed away of natural causes.'],
      ['My most memorable role was disguising myself as a hot, middle-aged, curvy brunette with thick glasses and a messy bun.', 'I was meeting a politician to advocate for the expansion of the dairy industry in Czechia.', "Let's just say milk sales have increased tenfold since then."]
    ]},
    achille:{name:'Achille Laurent',portrait:'pfp/pfp106.png',file:'Achille',ids:new Set(['bh06']),clips:[
      ['Wait for our enemies to strike first. By doing so, they lower the number of possible outcomes.', 'It is only at this point that we begin planning for a decisive battle.'],
      ['I do not like to think of the French battle line as a static formation.', 'It is more akin to a levitating hummingbird, able to shift suddenly and seamlessly as if suspended in air.'],
      ['The Germans were fooled into thinking we would rely on the Maginot Line as the crux of our defense.', 'They planned their entire operation on breaching our lines and spearheading decisive breakthroughs through fortified positions.', 'It was the perfect diversion.'],
      ['I like to think that the French doctrine is far more sophisticated than the Soviet one.', 'The Soviets blunt offensives with sheer numbers. We blunt offensives with the abstract power of uncertainty and doubt.'],
      ['First and foremost, the French Army is trained not to break, not to rout even when the lines are breached.', 'As a matter of fact, this is the preferred outcome, because now we surround them on all sides.']
    ]},
    agentk:{name:'Agent-K',portrait:'pfp/pfp107.png',file:'AgentK',ids:new Set(['bh07']),clips:[
      ['Numbers were far easier for me to understand than other people. They are definitive; they are unchanging.', 'As long as you know the principles, the formula, and the meaning, they all coalesce into known outcomes.'],
      ["I'm not sure what to think of my childhood in Detroit. I miss Spasz; I miss Uncle Jenkins.", 'But I never had anyone else in my life that I felt I could trust.', 'In elementary school, all I remember was drawing in the sand by myself while everyone else played on the playground.'],
      ['Uncle Jenkins used to joke that whenever he talked to me, it felt like he was talking to a computer assistant.', 'He told me I should try something new, something that suited my interests and who I am.', 'So I took what he said to heart and started learning how to code.'],
      ['I heard that the Riemann hypothesis was solved some time ago. To be honest, I wanted to be the one who solved it.', "Navier–Stokes interested me for some time, and maybe the Hodge Conjecture, but I'll have to decide which one to pursue next."],
      ["Terminals, firewalls, network protocols, security databases: no level of encryption or safeguards fazes me.", "When it comes to the practical applications of code, ALPINE likes to say that I'm the best in the world at it."]
    ]},
    majaUniversity:{name:'Maja Kaminska (University)',portrait:'pfp/pfp108.png',file:'MajaUniversity',ids:new Set(['bh08']),clips:[
      ["There is no such thing as a drink that 'hits hard' without a little bit of Żołądkowa Gorzka.", "It's the vodka that makes you realize who you really are and the circumstances you have been embedded into."],
      ['Growing up is realizing that the fun of graffitiing a building is not the idea of defying authority', 'or drawing on historical monuments.', 'It is the realization that you can do all of these things', 'while signing it with the name of your greatest op.'],
      ["There are all these guys asking me out, and I keep telling them the same thing: No, sorry, I'm just a femcel chud.", 'I listen to alt-rock, and my dream is to work a job where I can fight fascists with a laser machine gun.'],
      ["I'd rather go to the pit of death and despair than spend a day without wearing my ribbons or listening to indie music.", "My entire consciousness hinges on the idea that I'm so quirky and punky."],
      ['Instead of thinking about what you are going to do today, think about what you could do.', "Think about all the administrative buildings that still haven't received a bomb threat.", 'Think about all the school computers you could install malware on.', 'Think about all the drinks you could spike at a frat party.']
    ]},
    alondraMercenary:{name:'Alondra Hopkins (Mercenary)',portrait:'pfp/pfp109.png',file:'AlondraMerc',ids:new Set(['bh09']),clips:[
      ["Just... give up. Let's make this easier for both of us. It doesn't have to be messy."],
      ["I don't know. I don't care. If they tell me where to go, then I go."],
      ["I don't have a past. I don't have a future. The only thing I can do is live."],
      ["Warfare and death: why don't I feel anything about it? Why don't I love it? Why don't I hate it?"],
      ["I'm not a judge. I'm not a reaper. I'm just the ferrywoman, carrying out the duties I've been instructed to do."]
    ]},
    francisek:{name:'Francisek',portrait:'pfp/pfp110.png',file:'Francisek',ids:new Set(['bh10']),clips:[
      ['They told me to follow my dreams. They told me I could be anything I wanted.', 'But who cares about dreams when you make 600,000 zloty a year driving a cab?'],
      ["You know, I kind of don't agree with how Mr. Janowicz treats you guys.", 'You guys barely interact with any other children your age except yourselves.', 'Maybe that is why Zsofia and Rozsi are so socially unadjusted?'],
      ['You think I got this job by the merit of my abilities? No way.', "I got this job because I'm a decently attractive fellow who looks good in photos when I open the door for Mr. Janowicz in front of the National Parliament."],
      ["You know, one of these days, when you become the president or dictator of Poland or whatever, please don't expand the public transit system from Krakow to your house..."],
      ["Don't tell Mr. Janowicz, but I secretly love the European Union.", "I don't like what he's doing with the country, but how can I complain?", 'I get paid more money than the entire economy of Malawi.']
    ]},
    felicytaUniversity:{name:'Felicyta Janowicz (University)',portrait:'pfp/pfp111.png',file:'FelicytaUni',ids:new Set(['bh11']),clips:[
      ['While a technocracy prioritizes empirical efficiency and expert-led policy,', 'critics argue it suffers from a severe democratic deficit by insulating decision-makers from voter accountability.'],
      ['High levels of affective polarization mean voters increasingly view members of the opposing party not just as ideological rivals, but as existential threats to the nation.'],
      ['Under conditions of international anarchy, states remain preoccupied with relative gains,', 'creating an acute security dilemma whenever one actor modernizes its defensive capabilities.'],
      ['Sustained natural resource rents frequently induce a rentier state dynamic,', 'insulating the ruling elite from taxation-driven accountability mechanisms and entrenching competitive authoritarianism.'],
      ['While rational choice institutionalism models actors as utility maximizers operating within fixed rules,', 'historical institutionalism emphasizes how timing and sequencing shape preferences over time...']
    ]},
    louis:{name:'Louis LeJeune',portrait:'pfp/pfp112.png',file:'Louis',ids:new Set(['bh12']),clips:[
      ['I never asked to become king of Flanders. I never asked to bear the weight of this entire country.', 'Circumstance thrust me into this position, and now people are surprised that I, a twenty-year-old king, struggle with ruling the country?'],
      ['Zonnehoed: it is my favorite flower in the garden.', 'Perched upon a radiant mane of sunlight rests a cradled black crown, composed but striking.'],
      ['I wander my gardens during times of stress, when I feel that I need to refresh my mind.', 'It just so happens that this occurs rather frequently.'],
      ['I know the name of every flower in Flanders by heart. It is the only thing I studied since youth.', 'One of these days I hope to step down from the throne and become a botanist.'],
      ['Every day, I pick out one Zonnehoed from the garden, and it becomes my companion for the day.', 'We spend an ephemeral day together, speaking of curiosities and sharing our deepest emotional struggles.']
    ]},
    hugh:{name:'Hugh Roberts',portrait:'pfp/pfp113.png',file:'Hugh',ids:new Set(['bh13']),clips:[
      ['When you look at someone, what do you see? Their personality? Their interests? Their physical appearance?', 'Because for me, all I see are Franklins!'],
      ["One day, the mafia broke into my home, guns blazing, and had me dead to rights. Even John Wick wouldn't have made it out alive.", "But do you know what I have that John Wick doesn't? Enough cheddar to feed all of Wisconsin for a month!"],
      ["They say you can't buy happiness with money, and you know what? These guys have a point.", "But they don't see the full picture: you don't need to buy happiness if making money is your happiness!"],
      ['And there was my little cousin, sick and dying of an incurable disease, bedridden in a dark hospital in Brooklyn.', 'After all these years, I still remember my last words to her: "Can I use your life insurance to buy the dip?"'],
      ["All this talk about the greatest evil in the world fails to recognize one basic fact: you'll always know a banker is greedy and self-interested.", "Bankers aren't two-faced. Who you really have to be careful about are the politicians and religious leaders!"]
    ]},
    chloe:{name:'Chloe Kirk',portrait:'pfp/pfp114.png',file:'Chloe',ids:new Set(['bh14']),clips:[
      ["Your compacts, your accords, your frameworks: it's all just meaningless ramble.", 'I have no respect for the lack of will displayed by the member nations here. How about we take a stand and protect the innocents of the world?'],
      ['A vote to abstain is a vote against progress.', 'For decades now the United Nations has been the laughingstock of the world, and the longer we abstain, the less credibility we will have as an organization.'],
      ["No, don't be mistaken. I don't want the United Nations to be a collaborative organization.", 'I want a United Nations that does everything in its power to do the right thing, even if the member states are too deluded to realize it.'],
      ['Deploy the troops. Deploy the troops. Deploy the troops.', 'Send Maja Kaminska and the 5th Army to bring order back into Rhodesia immediately.', 'As the High Commissioner of the UN, I exercise my veto power to authorize this action.'],
      ['I do not tolerate the status quo, because the status quo is currently allowing the continued oppression of millions around the world.', 'I will not rest until justice and equality are brought to all corners of the known world.']
    ]},
    hsiehLing:{name:'Hsieh-Ling',portrait:'pfp/pfp115.png',file:'Hsieh',ids:new Set(['bh15']),clips:[
      ['A pork steak makes me feel full.', 'A glass of spring water makes me feel refreshed.', 'A pint of beer makes me feel hearty.', 'A dead commie ground into a hamburger patty and served to me with a side of French fries and a cola makes me feel alive.'],
      ['Good job, men, on decisively capturing the objective!', 'But do not lose sight of what really matters:', 'killing as many commies as fucking possible!'],
      ['I know some of you men may be hesitant about fighting against those you would call your countrymen.', "But it is like the old quote by Martin Luther King:", 'it is not about the color of your skin, but the content of your character.', 'It does not matter that they look like us.', 'We should still be blowing their brains out with machine-gun fire', 'because commies are vile vermin that deserve to be eradicated from the face of the earth.'],
      ['Have you heard of the Battle of the Red Cliffs?', 'Cao Cao failed to launch a naval invasion across the Yangtze River, losing thousands of soldiers.', 'And yet here I stand, south of the Yangtze, accompanied by half a million Nationalist soldiers.', 'I suppose that makes me greater than Cao Cao.'],
      ['My great-grandparents fled Red China almost a hundred years ago,', 'forced to abandon everything they knew and rebuild their lives from scratch in an unfamiliar land.', 'Now I am the heir to their legacy,', 'returning to reconquer the land that rightfully belongs to my ancestors.']
    ]},
    liHuaBattle:{name:'Li-Hua (Battle-Ready)',portrait:'pfp/pfp116.png',file:'LiHua',ids:new Set(['bh16']),clips:[
      ['For two thousand years, I have perfected my bladework to the utmost level of mastery.', 'I know not the difference between my sword and my own soul, nor between the words I speak and the thrusts I perform.', 'I recall nothing of the life I once had before I picked up a sword.'],
      ['As time passes through the centuries and millennia, everything seems to fade into the morning mist.', 'The reeds might shift. The pond might ripple. But the frog never jumps.'],
      ['The dragon is slow to anger. He keeps to himself and lives peacefully, tending to the gardens of his mountainous abode.', 'But tremble before his ferocious wrath when he opens his gaping maw and roars.'],
      ['Sweeping moonlight over a silver plain,', 'a falling star that shatters the sky:', 'the constellations of the night sky guide the arc of my blade.'],
      ['To subdue the enemy without fighting is the supreme excellence.', 'And yet, in truly desperate times, when even Heaven has been thrown into chaos, all swords must be raised from plowshares...']
    ]},
    jakob:{name:'Jakob Eltzholtz',portrait:'pfp/pfp117.png',file:'Jakob',ids:new Set(['bh17']),clips:[
      ['I mean, look at this mercenary group of ours...', 'Our sweaty backs pressed against each other,', 'our heavy breathing in the cool night air,', 'the way we grip tightly onto our weapons...', "Are we pretending that this isn't at least a little bit gay?"],
      ['My father taught me how to read, how to write, how to run and how to ride a bike.', "But it was Siggy's that taught me what it means to be human."],
      ['Honestly, what sounds better?', 'The apocalypse, where you have the full freedom to bash in the skulls of zombified boomers without consequence,', 'or the alternative, where you watch as they send four hundred million dollars to Israel for the fifth time this year?'],
      ['As a zombie dies, you can see the last shred of humanity finally reach their eyes one last time.', 'Memories of their youth, their struggles, their happiness, their joys, their sadness, and their love flash through the withering light of their eyes.', 'The moment I see this light, I raise my warhammer and bash their skull into a thick red paste.'],
      ['This is way better than playing a video game!', 'Instead of killing virtual characters on a screen,', 'I get to kill real-life people who had entire lives with families, dreams, and ambitions!', 'So hecking based!']
    ]},
    abed:{name:'Abed',portrait:'pfp/pfp119.png',file:'Abed',ids:new Set(['bh19']),clips:[
      ["You've got it mixed up, dumbass. The Fall of America is the means. Maelyn's feet are the ends."],
      ['These are the terms of my demands...', 'Daily foot pictures from Emika.', "Emika's old shoes will be brought to me twice a year...", 'I will be allowed to pin messages in the Discord channel...'],
      ["No amount of begging from my bitch foid wife is going to stop me", 'from buying four hundred dollars of elemental sodium from Costco every Tuesday.'],
      ['I injected a syringe of pure uranium into my bloodstream and my testicles started burning.'],
      ['Three cups of cough syrup, 300 milligrams of Phenibut, a liter of gasoline, and two raw eggs in a blender.', 'Let sit for twenty minutes, then top it off with 10 milligrams of liquefied antimatter. Drink it, then check your T. Thank me later.']
    ]},
    makennaBirdCult:{name:'Makenna (Bird Cult)',portrait:'pfp/pfp120.png',file:'MakennaBC',ids:new Set(['bh20']),clips:[
      ["I haven't felt a more stinging betrayal since Juan Carlos...", 'You, a proud citizen of Costa Rica, would dare litter a plastic water bottle on the streets?', 'Did you even think of the poor, majestic toucan', 'whose final breath may have been stolen by your reckless Dasani?', 'I sentence you to death by firing squad.'],
      ['Bow before the portrait of Mimi.', 'Notice her flourishing feathers, the esteemed expression she wears upon her beak,', 'and the way her slender legs arrange themselves into a dignified pose.', 'Acknowledge your inferiority as a human being, pray for her forgiveness,', 'and leave a sufficient offering before you leave.', 'Failure to bow deeply enough will result in death by The Pulper.'],
      ['On this beautiful day for bird-kind,', 'I announce the inauguration of the MINAE Death Squad.', 'Tireless defenders of bird-kind, executioners of the wicked:', 'the Death Squads have been given full legal immunity', 'to brutally gun down anyone deemed unfaithful to our cause.', "Starting now, anyone in this plaza who isn't cheering loudly enough will be promptly executed."],
      ['My first decree has been finalized at all levels of governance.', 'From this day onward, all citizens of Costa Rica are no longer allowed to reproduce.', 'For too long has the stain of humankind poisoned the delicate ecosystem of these lands,', 'indirectly causing harm to thousands of generations of avians.', 'Voluntary euthanasia will also be encouraged for all ages,', 'and those who volunteer will receive a twenty-five-dollar Visa gift card for their family members.'],
      ['I have gathered fifteen counter-revolutionaries before us today,', 'a collection of morally repugnant humans who somehow think humankind is superior', 'to the everlasting grace of avian-kind.', 'This blatant disregard of The Truth will not be tolerated.', 'We will skin them alive before the Temple of Mimi to express our deepest apologies.']
    ]},
    jaime:{name:'Jaime',portrait:'pfp/pfp122.png',file:'Jaime',ids:new Set(['bh22']),clips:[
      ['A pale moon rises above the shore today.', 'Murky silver murmurs over the waves,', 'and starlight pours sparkling glass over the sand.'],
      ['When we die, what happens? Is it the darkness, the chill of eternal nothingness?', 'Or does a loving mother reach out and hold you snugly within the clasp of her hands, cradling you amongst a tapestry of stars and moonlight?'],
      ["How can I bear to go to bed when the beauty of the night sky reveals itself while I'm asleep?"],
      ['Seldom do people from the outside visit the island.', 'Some say we live on the very edges of the world,', 'and that if you follow the wind for some leagues,', 'you will reach the Last Chasm, where the sea ends and oblivion awaits.'],
      ['The people of my island say the Tower has stood there since the beginning of time, before the memories of even our earliest ancestors.', 'No one knows who built it, where it came from, or what it was for.', 'But during the darkest nights of the year, I can see the faintest light flicker from within.']
    ]},
    oktai:{name:'Oktai',portrait:'pfp/pfp121.png',file:'Oktai',ids:new Set(['bh21']),clips:[
      ['The Taklamakan is unpredictable.', 'During the day, scalding heat beats down upon your face,', 'but by night, frigid winds expel the warmth from your breath.', 'Its shifting dunes swallow any road,', 'and an oasis on the horizon might be obscured by mountains of sand by the end of the day.'],
      ['We locals call the Taklamakan the Sea of Death, or the Place of No Return.', 'But fret not: as long as you stay close to me, your chances of death drop to a mere ten percent per expedition!'],
      ['The Taklamakan used to be at the crossroads of civilizations.', 'Ancient trade routes thrived despite the arid wasteland,', 'and even the Silk Road ran along its edges,', 'supporting prosperous kingdoms and trading outposts.'],
      ['Jeremiah was keen to have eyes in all corners of the world, even in this barren pocket of land.', 'And if someone needs to go into hiding, Jeremiah knows whom to telegraph!'],
      ["Ten years ago, my ex-wife threatened divorce if I didn't leave the Taklamakan for a job opportunity in Shanghai.", "From my perspective, I wasn't willing to give up my marriage for some childhood sweetheart!"]
    ]},
    jimmyCynthia:{name:"Jimmy (Post-Cynthia Hug)",portrait:"pfp/pfp118.png",file:"JimmyCyn",ids:new Set(["bh18"]),clips:[["Cynthia was always just a high school friend. And high school friends naturally drift apart after many years.", "This is the cope that I must take to my grave."], ["When her arms made contact with my body, I felt my breast fill with a primordial warmth seldom felt by the modern man.", "A rush of pure oxytocin reached the crown of my head, and for a fleeting moment I felt my kingdom of inceldom crumble away."], ["She was perfect. Her stocky figure, her wide eyed mestizo features, the way her cheeks lifted when she smiled.", "But circumstance demands that this skinny white boy from Temecula must walk the path of an incel."], ["On a rainy summer day, while I was working at Stater Brothers, I saw her walk up to my checkout aisle.", "When we made eye contact, it felt like I was looking into the eyes of a stranger.", "Five years of living in Biden’s Post Fauci America had clearly weathered her once youthful soul.", "As she left, a cold chill came up on my spine, and that was the last time I ever saw her."], ["If one were to study The Great Incels of history, such as Isaac Newton, Elliot Rodger, and Asmongold,", "then one would realize the reality of my situation - Because the truth is,", "I loved the concept of Cynthia more than I loved her as a person."]]},
    jorgeElViaje:{name:"Jorge Alvarez (El Hombre Piña)",portrait:"pfp/pfp126.png",file:"JorgeElViaje",ids:new Set(["101"]),clips:[["I’ve made up my mind.", "I will visit every single last village in Caribbea, trekking through sweltering valleys, rugged mountains, and dense rainforests.", "I will teach them what I know, I will give them food and medicine, I will speak to them and learn about their plights and sorrows."], ["I have been blinded by the comforts of Havano, living in my large house with its blue balcony by the sea.", "How could I possibly call myself a “successful farmer,”", "when the people of East Caribbea must put in so much more work just for a fraction of the output?"], ["I will give each village the seeds of my pineapples and teach them exactly how to grow it,", "so that they may enjoy them for the rest of their lives without worrying about its cost.", "I don't care about the loss of profits.", "I didn’t create this pineapple just to have it be hoarded by the elites of Havano."], ["I’m aware that they have been starting to see me as some kind of hero, like a celebrity.", "But I don’t want to become that kind of mythical figure.", "I just want to help them, to be who I am and hopefully bring some kind of happiness to their life.", "I'm just a simple man who grows pineapples for a living."], ["From the people I’ve met along my journey, I‘ve already learned so much.", "I see their lives, their struggles, their joys, and their hopes.", "I cannot help but feel that my true calling is not to be some merchant or businessman,", "but to help the people of these lands realize their dreams."]]},
    anneAnarchist:{name:"Anne Stone (Anarchist)",portrait:"pfp/pfp127.png",file:"AnneAnarchist",ids:new Set(["102"]),clips:[["The Old World was plagued by centuries of inequality and oppression,", "and it took revolutions of entire nations over generations to change society for the better - we must not forget the lessons of the past,", "and we must strive to do all that we can do to bring down the Old Elite, by any means necessary!"], ["They say that actions speak louder than words.", "Perhaps that's why a strongly worded letter is thrown into the rubbish,", "while a burning dockyard gets your point across without a single word needed."], ["Wordplay is a delicate art, taking years of study to master its craft.", "But why spend years of your life for such ends, when pointing a flintlock at someone’s head is an even more convincing argument?"], ["Tolerance is a virtue, but I refuse to tolerate collaborators of the state,", "who perpetuate the cycle of oppression just because other people happen to be born to the wrong bloodline,", "in the wrong place."], ["When it comes to dealing with proponents of the Old Elite, my perspective on torture…liberalizes.", "As a matter of fact, now that I’m speaking to you, I’m not even sure I remember the conventions of regular conversation.", "Say, where you come from, is waterboarding a common way of greeting?"]]},
    jorgeRevolutionary:{name:"Jorge Alvarez (Revolutionary)",portrait:"pfp/card-105-portrait.png",file:"JorgeRev",ids:new Set(["105"]),clips:[["Many have asked me why I would come all the way to East Caribbea, leaving the comforts of Havano,", "just to meet a bunch of “peasants” in the countryside.", "But as I stand amongst you all today, I don't see such “peasants” they speak of.", "I see dreamers and artists, warriors and leaders.", "What the people of Havano fail to see is the unbridled will within the hearts of every one last person standing before me today."], ["For hundreds of years the Old Elite have lied to you, convincing you that you need the government in Havano more than they need you.", "But without the people of East Caribbea, who would feed the thousands in Havano? Who would mine their stone?", "Who would build their ships, fish in their seas, and chop their trees?", "The truth is, they need you more than you need them. And they are scared that you will know the truth."], ["My dream is to see all of Caribbea share in the same prosperity that Havano enjoys today.", "There would be no such distinction as the “peasants” of West Caribbea and “elites” of Havano.", "Society would no longer look down upon farmers, fishermen, and miners as they do today,", "but rather see them in the same light as a magistrate, a governor, or artisan."], ["Six months ago, I had almost nothing left.", "Battered and bruised, I washed onto the shore of Caribbea and found myself stranded in a land I hardly knew.", "Now here I stand, surrounded by thousands from all over East Caribbea,", "declaring a revolution to change the course of the world forever - without everyone’s kindness and strength,", "I would not be here today."], ["No, this journey was never just my own.", "Onwards, people of East Caribbea, let us walk together to the shores of the Caribbea Sea and demonstrate our will to the Elites of Havano!", "As long as we march, as long as our yellow banners are raised and our spirits are high, the sun will never set before us."]]},
    santiagoGeneral:{name:"Santiago Alvarez (General)",portrait:"pfp/pfp128.png",file:"SantiagoGen",ids:new Set(["103"]),clips:[["If you want progress made, then leave it to me.", "We will march to the shore and make sure that these revolutionaries understand that opposing the Old Elite means to pay with your life."], ["All victories come with sacrifice. The more you’re willing to lose, the more you could gain.", "My soldiers fully understand this fact, and trust me to make the right sacrifices."], ["The Revolutionaries hold onto this blind delusion, fed to them by Jorge Alvarez,", "that there is a path to overthrowing the Old Elite by peaceful means.", "How about we show them what it truly means to be at peace, by laying them to rest on the ground where they stand?"], ["I serve the Viejos. My cause is to the Old Elite. My duty is to serve Havano.", "I will not tolerate watching these revolutionaries tear down the culture, the city, and the people that I know and love."], ["When dealing with revolutionaries, it doesn’t matter how many of them you kill.", "Every dead revolutionary becomes a martyr, inspiring their friends and family to take arms in vengeance.", "What truly matters is extinguishing their beloved hope - at every opportunity,", "we must let them know the high price they pay for their opposition."]]},
    riveraRevolutionary:{name:"Rivera (Revolutionary)",portrait:"pfp/card-104-portrait.png",file:"RiveraRev",ids:new Set(["104"]),clips:[["When this is all said and done, I hope to go back to my home and live out the rest of my life with my daughter, Sofia,", "in a new Caribbea free from the rule of the Old Elite"], ["The Elites in Havano sees East Caribbea as a brutish and uncivilized land, a place which exists only to supply Havano with basic resources.", "But the rolling hills and dense jungles of East Caribbea are my home, and we must make it clear that this homeland we share deserves more"], ["Countrymen,", "Let us walk together to the shores of West Caribbea", "and demand to the Old Elite that we are treated with the same dignity as the people of Havano.", "Think about your families, your children and your spouses - we all deserve better."], ["Do you all remember the days in our youth when the Magistrates of Havano would knock on your doors,", "accompanied by a company of the regime’s riflemen?", "They claim to come in peace, to maintain the security of our lands,", "but even as young children we understood that their intentions were not so noble.", "They would take half of our entire harvest, leaving just enough for us to get by through the winter…"], ["Never forget the true intentions of the Elite in Havano.", "They built us roads, but only so that we could supply our crops to Havano.", "They built us schools, but only so that we would learn from their history.", "They built us clinics, but only so that we could go back to working the fields more quickly…"]]},
    anneRevolutionary:{name:"Anne Stone (Revolutionary)",portrait:"pfp/card-107-portrait.svg",file:"AnneRev",ids:new Set(["107"]),clips:[["Of course I come from privilege.", "I did not realize the true nature of Caribbea until I was exposed to Old World texts I read in university.", "But to take your privilege and to use it to fight on the behalf of others - it is the least that can be done."], ["For a long time, I thought that violent revolution was the only hope we had of toppling the system.", "But violence only begets more violence,", "and a man like General Santiago may have only come to be how he is today because of my own flawed actions.", "I must do all that I can to right my wrongs."], ["The villages of East Caribbea consists of a sparse collection of a few dozen homes, populated by about only a hundred people per village.", "When conflict arises, they must work through their differences with dialogue, lest they risk permanently fragmenting the community.", "Jorge is right - if any revolution is to succeed, we must not force East Caribbea to become something it isn’t."], ["Violence is something brutes and bullies resort to when they cannot solve their problems by other means,", "when they cannot think through compromise or dialogue to arrive at a solution.", "This is precisely the language of the Old Elite. But in the past, I was no better."], ["The greatest political question of our time is asking not only what we can learn from the past,", "but also what cannot be assumed just because it happened in the past - this was this greatest fault of my past beliefs."]]},
    joseGarcia:{name:"Jose Garcia",portrait:"pfp/card-106-portrait.png",file:"Jose",ids:new Set(["106"]),clips:[["The revolutionaries are conveniently ignoring the fact", "that it took countless generations of hard work from the people of the city", "to make Havano the splendid metropolis that it is today.", "They do not understand the magnitude of this undertaking."], ["The reality is that it is difficult for abstract political ideas to survive when you have to worry about next season’s harvest,", "your ailing children, and a crumbling abode."], ["The Garcia family prides themselves on the wealth and influence we hold over Havano and all of Caribbea - we are politicians,", "bankers, magistrates, lawyers, generals, and businessmen.", "Without us, the administration of the nation would fall apart."], ["I have lived a long life, and I have seen all manner of protests, movements, and attempts at revolution.", "The Elites of Havano are simply too resilient, too smart, and too resourceful for these simple peasants,", "and with enough time, we can weather any pathetic attempt at overthrowing us."], ["We control the army, we control the press, we control the administration,", "and we control the economy - from our high seats in Havano, we are untouchable.", "They can desire our fortunes all they want, but history has shown that they never gain the momentum needed to even threaten us."]]},
    sofia:{name:"Sofia",portrait:"pfp/pfp133.png",file:"Sofia",ids:new Set(["108"]),clips:[["One day, I would love to see Havano.", "I want to eat grilled fish, swim in the Caribbea sea, and go light a Night lantern!"], ["I miss mother. I haven’t seen her for so many years now, ever since you said she left for Havano.", "When do you think she will come back, papa?"], ["I want to see a fat person one day. They are so round, cute, and huggable, they are like a giant pufferfish!"], ["Papa…do you think one day, we will ever move to Havano?", "Where we live right now, there is no one else to talk to…I want someone to talk to! Isn’t it a bit lonely?"], ["The house is so old and raggedy, and it's slumped over just like an old man! But I still like our house.", "It's like a cranky grandpa to me."]]},
    donJulio:{name:"Don Julio",portrait:"pfp/pfp134.png",file:"DonJulio",ids:new Set(["109"]),clips:[["I am living proof of the Havano dream!", "I was born to but simple artisans in the East Quadrant, but managed to make my way up the ranks of society through my daring endeavors.", "Be bold, be confident, and be unrelenting! Of course, perhaps my irresistible charm was also a factor!"], ["Even I think the Old Elite is too entrenched in their ways.", "Many of these lineages are sitting on a dragon’s hoard of gold in their family vaults,", "but it’s all useless because they are too scared to spend it!", "Imagine the dominions they could rule, the power they could gain, the Colombo women they could buy,", "if only they’d be willing to take a risk!"], ["I am what they would call, the “New Elite.” I was not born to familial wealth,", "and I’m not some decrepit dinosaur who has had his political office passed down to him through generations.", "The Old Elite respect my wealth and the status I wield, but not my bloodline or lineage.", "In some ways, I don’t fully belong in any segment of society. But it matters not - soon all will bow to my name!"], ["I can respect the revolutionaries for laying down their lives for a cause they believe in.", "I have never seen such a beautiful display of pure human will.", "But nevertheless, they oppose my interests, and thus I match them with my own unrelenting will."], ["The Old Elite have deployed the Havano Infantry to Santa Rosa Beach as a show of force to intimidate Alvarez’s followers.", "How pathetic.", "To tell you the truth,", "I’m tempted to pay off General Santiago so that he would give orders to massacre every last one of them,", "so that their will is forever shattered!"]]},
    sebastian:{name:"Sebastián",portrait:"pfp/pfp135.png",file:"Sebastian",ids:new Set(["110"]),clips:[["The dockyard is the beating heart of Havano!", "Supplies, people, and trade flood in here from all corners of the world, from Caribbea and Colombo,", "bringing not only wares but also news from abroad.", "If you want the latest scoop, don’t go to the papers, come to the docks instead!"], ["At the end of the day, I like to unwind by going to the North fishing pier, buying myself a sugar cane malt,", "and watching the sun set beneath the horizon.", "I see the last catch of the day trickle in, dockworkers unloading the last batch of crates,", "and the quiet conversations of fishmongers in their closed market stands.", "Stay long enough, and children come out from school and launch sea lanterns into the sea."], ["I love every part of working on the dockyards, down to the last detail - the slimy market stands,", "the creaking of ship hulls, the fish market arguments, the constant clatter and clanging of bells, the smell of sweat,", "fish, and sand in the air."], ["My father, my grandfather, and my great grandfather have all spent their entire lives on this very dockyard,", "and I have no intentions of leaving myself.", "Whether my son continues the craft is up to him, but for me, what more could I ask for in life?"], ["Rumors tell of a giant fish roaming the waters of Caribbea, as large as a sloop, and whose skin is as white as porcelain.", "It was supposedly last sighted thirty years ago, off the coast of Santa Maria, but it has not been seen since.", "Now I’m not someone that typically enjoys a civil war, but they say if anyone ever catches it,", "All hell would break loose between the chefs and the fishermen of Havano:", "one side demanding to cook it in a stew", "and the other wanting to display it as a carnival trophy."]]},
    markmenz:{name:'Mark Menz',portrait:'pfp/pfp66.png',file:'MarkMenz',extension:'m4a',ids:new Set(['66']),clips:[
      ['What it do Flight Crew? FTC, Flight Team stand up! Today we got the Golden State Warriors. And their opponents? A bunch of nobodies.'],
      ["I always feel like somebody's watching meeeee... and I have no privacy who-oa-oa"],
      ["Speed please, I need this. My mom is kind of homeless. I live with my dad.", "I want to help out Speed. I'm watching the stream.", "Why you tryin' not to laugh bro? That's disrespectful bro."],
      ["Lebron call ba-a-all out. That's why he's the ki-i-ing wearing nu-u-umber twenty-three."],
      ["I'm going to become the greatest animator of all time. Then everyone will have to respect me. Believe it."]
    ]},
    boleslaw:{name:'Boleslaw Kopewicz',portrait:'pfp/pfp86.png',file:'Boleslaw',ids:new Set(['86']),clips:[
      ["You give me too much credit! I'm no politician or world leader.", "I'm just an average, humble lobbyist, looking to spread the word about the wonders of dairy products."],
      ["If you need a tall, charming, and handsome man, then look no further.", "I've got a mirror so you can get a better look at him."],
      ["Look, children, I'm aware that your father is somewhat... absent from the house.", 'But fret not, everything he does is for the benefit of you, of me, of Poland, and to a lesser extent, Zsofia.'],
      ["Let's not get mistaken here. I'm not your babysitter.", 'If anything, children, you are the ones babysitting me.', "That's right, it is your job to make sure that I am comfortably sitting on the couch, receiving an adequate supply of chips and alcohol.", 'Make sure you get the good stuff from the basement.'],
      ['No progress ever came from meek men. But strong men often destroy good progress too.', "That's why you always need an impartial bullshitter like me, always willing to shit on both sides of the aisle and eat it too."]
    ]},
    kvetkaukulele:{name:'Kv\u011btka Svoboda (Ukulele)',portrait:'pfp/pfp87.png',file:'KvetkaUkulele',ids:new Set(['87']),clips:[
      ['My bestest friends in order. Number one: Felicyta. Number two: my ukulele. Number three: everyone else.'],
      ["I'm perfectly aware that my singing bothers you.", "But trust in the power of the mere exposure effect: you'll come around eventually."],
      ["Many people go up to me and ask, 'What's the inspiration for your music?'", "And I tell them, 'Well, it's definitely not my father, my little brother, or Wodny Potok!'"],
      ["I know I'm not the greatest ukulele player. Or the best singer. Or the best music writer.", 'But I know that at least I sing with a passion: the passion of my hatred for politicians.'],
      ["I have no intentions to become a famous musician.", "Playing the ukulele, singing, it's just a passionate pastime of mine...", "Wait, what do you mean, 'Thank God'?" ]
    ]},
    wojciech:{name:'Wojciech',portrait:'pfp/pfp81.png',file:'Wojciech',ids:new Set(['81']),clips:[
      ['The best baits are the ones squirming about, still kicking with the last breaths of their life.','Nothing like sacrificing a life to end another one. I would know that well, as a former deployed marine.'],
      ['How much would it take to convince you to wrestle a bear?','Apparently for me, it was a pack of gum and a bottle of soda.'],
      ['It is true that I was once a five star general.','But honestly, it was all just paperwork and politics.','Often, I had wished I was just a regular soldier again.'],
      ['Listen up! The key to a good pierogi is in the dough and the broth.','It is not always about the meat, contrary to what people might think.'],
      ['You could say my life used to be exciting, traveling around the world, meeting people from all walks of life.','But never underestimate a warm hearth, a quaint river, and a good meal.']
    ]},
    youngrozsi:{name:'Rozsi Szocs (Youth)',portrait:'pfp/pfp88.png',file:'RozsiYouth',ids:new Set(['88']),clips:[
      ['And so Matthias I rode forth, shining sword in his hand, and the Black Army followed, plunging their gallant spears into the ranks of the Ottoman host.'],
      ['Do not let my siblings disturb me! I need peace and quiet to digest the glorious deeds of my forefathers.','I must know how Hungary stood tall during the Siege of Belgrade.'],
      ['This sword was passed down to me by my forefathers, and thus I was bestowed with a divine purpose: to restore the greatness of Hungary!'],
      ['Zsofia? No, no, no, do not speak to me about the devil. She is wicked. She is evil.','All she cares about is her face and her hair and her makeup. She is super shallow!','She would not understand the complexity of the textbooks and novels I digest.'],
      ['You see that grove of trees in the distance? Behind them lies a host of Mongol horsemen, itching to conquer Wodny Potok for themselves.','But fear not. With my legendary sword, I will drive them back and claim victory on this day!']
    ]},
    youngzsofia:{name:'Zsofia Szocs (Youth)',portrait:'pfp/pfp89.png',file:'YoungZsofia',ids:new Set(['89']),clips:[
      ['Dad, next time you go out into Warsaw, do you think you can buy me these snow boots?','I like the little kitty on the heels.'],
      ["Kvetka, help me convince Rozsi that his dressing style is ridiculous and that it's making me annoyed!", 'That orange does not go well with the gray...'],
      ["Sometimes I just want Rozsi to not exist. He's always up in my business!", "Do you think you can make that happen? He's such an annoying little brother!"],
      ["I can't wait to get out of Wodny Potok and one day move to Warsaw or Krakow!", "It's so boring here. The only people I can talk to are my siblings minus Rozsi, and old Mr. Kowalski the lumberjack!"],
      ["Wojciech always makes the most delicious food. I really like his pancakes and pierogi.", "I just wish he would give me some of Rozsi's food so he has less and I have more."]
    ]},
    wojciechfisherman:{name:'Wojciech (Fisherman)',portrait:'pfp/pfp90.png',file:'WojciechFisherman',ids:new Set(['90']),clips:[
      ['Patience is the key to fishing. Become the wind, become the river, become the fish.','That is, up until you stomp on its head after catching it, of course.'],
      ['When I was stranded in Guam in 1998 after a furious typhoon, I had to fish to survive. Many of my comrades did not make it.','I had to use their livers as bait. Do not worry, they only haunt me in my dreams now.'],
      ['When I am fishing by this quaint Polish river, I feel the hours pass on by like nothing.','Either that, or it is the dementia hitting early.'],
      ["The largest fish I ever caught? An eight-foot-long catfish from the Polish River.", "In the ocean? Let's just say I cannot disclose that, or else I'll get arrested by certain agencies... Hahaha!"],
      ['The best baits are the ones squirming about, still kicking with the last breaths of their life.','Nothing like sacrificing a life to end another one. I would know that well, as a former deployed marine.']
    ]},
    sebastyen:{name:'Sebastyen Janowicz',portrait:'pfp/pfp83.png',file:'Sebastyen',ids:new Set(['83']),clips:[
      ['Poland, the Czech Republic, Slovakia, and Hungary: we stand together as Visegrad, the defenders of Europe.'],
      ['In the political world, your connections are the key to success.','A simple dinner party goes a long way.'],
      ['The modern political systems are rotten and corrupt.','Uneducated voters take to the polls, making decisions they hardly know anything about.','Sometimes, a strong leader is what a country needs.'],
      ['Policy is not the method of electoral victory, cultivating a particular character is.','You must ask yourself, who would the people want?'],
      ['A country must be self sufficient even in desperate times.','Trade is still good, so long as we do not sell our country out to foreign interests for the sake of it.']
    ]},
    youngkvetka:{name:'Kv\u011btka Svoboda (Youth)',portrait:'pfp/pfp84.png',file:'YoungKvetka',ids:new Set(['84']),clips:[
      ['One of these days, I will climb to the highest peak on the Carpathians, and become queen of this world!'],
      ['Hmm, if I go into the forest, what should I bring back for my siblings?','Felicyta likes flowers, Zsofia likes feathers, and Rozsi likes... sticks?'],
      ['On a snowy winter day, that is a sign to go OUTSIDE, not to stay indoors and read boring books!'],
      ['I swear I saw an evil snowman outside the window last night!','It had a tattered black hat, a creepy smile, and really, really long sticks shaped like claws!'],
      ["Guys! We have to retrieve Wojciech's super secret pierogi recipe from the forest!", "He won't be able to cook us his delicious pierogi for dinner if we don't find it!", "Wait, what do you mean it's just a trick for us to stop bothering Dad?"]
    ]},
    youngfelicyta:{name:'Felicyta Janowicz (Youth)',portrait:'pfp/pfp82.png',file:'YoungFelicyta',ids:new Set(['82']),clips:[
      ['Why are there no penguins in the Carpathians? I would like to have a penguin as a pet.'],
      ['The snow is falling, winter is here, and now I want to build a handsome snowman!'],
      ['I heard there are many pretty flowers in the forests... I want to find a pretty one and draw it one day.'],
      ["It's sooo cold this morning! Because it's so cold, does this mean I can have another hot chocolate with extra sugar?"],
      ["Hmm, I don't know if I want to snowball fight with Zsofia.", 'She is very mean and likes to throw them very hard at my face.']
    ]},
    felicytakvetka:{
      name:'Felicyta and Květka',portrait:'pfp/pfp100.png',file:'FelicytaKvetka',
      ids:new Set(['01','85','100','bh11','19']),
      requiresBoth:['19',['01','85','100','bh11']],unionCardId:'100',
      speakerPortraits:{felicyta:'pfp/pfp100.png',kvetka:'pfp/pfp100.png'},speakerCrops:{felicyta:'right',kvetka:'left'},
      speakerNames:{felicyta:'Felicyta Janowicz (Youth)',kvetka:'Květka Svoboda (Youth)'},
      clips:[[{"speaker":"kvetka","text":"I say today, we climb to the top of the Carpathian Mountains!"},{"speaker":"felicyta","text":"Um, isn't there supposed to be a snowstorm later today?"},{"speaker":"kvetka","text":"No worries! When lightning strikes and splinters a tree in two, we will use it to slide back down the mountain to safety!"},{"speaker":"felicyta","text":"Okay, but if Dad asks whose idea it was, you're taking the blame!"}],[{"speaker":"felicyta","text":"Květka, what's your favorite day of the week?"},{"speaker":"kvetka","text":"Any day I spend with you, of course!"},{"speaker":"felicyta","text":"Aw, that's sweet! Mine is Thursday."}],[{"speaker":"kvetka","text":"I think one day you'll find someone who'll finally break you out of your shell..."},{"speaker":"felicyta","text":"Maybe... but I like my life here. I like the snow, the pancakes..."},{"speaker":"kvetka","text":"Well, I'm betting it's going to be a cute boy!"}],[{"speaker":"felicyta","text":"Květka... we have a very serious matter..."},{"speaker":"kvetka","text":"Oh no... did you forget to do your German homework?"},{"speaker":"felicyta","text":"Worse... Rozsi and Zsofia have gone an entire day without arguing..."}],[{"speaker":"kvetka","text":"Honestly, I love the forests... the snow... the gloomy winters... How about you?"},{"speaker":"felicyta","text":"I guess... I guess I don't know yet. I know it's been fifteen years, but I still haven't made up my mind."},{"speaker":"kvetka","text":"No rush. But one day, you'll have to leave it behind. Will you be ready when the time comes?"}]]
    },
    felicyta:{
      name:'Felicyta Janowicz', portrait:'pfp/pfp1.png', portraitsById:{'85':'pfp/pfp85.png'}, ids:new Set(['01', '85']), file:'Felicyta',
      clips:[
        ["I've made my decision.", 'I will not deploy troops in the Polish heartland.', 'I will not force my soldiers to fight.', 'I will not subject my people to the horrors of war.'],
        ['A thousand years of history rests upon my shoulders.', 'But the only thing that matters are the people who live in this country right now.'],
        ['Their gaze was freezing iron, their rage the smothering darkness.', 'The marks on their chest... recited the screams of their cruel ends, carved by the murderous implements of war.'],
        ['There is no nation without its people.', 'Cities can be rebuilt, farms replowed.', "But memories, those of one's first love... the embrace of a tender mother... and the breeze on a cool Summer Day... those are lost forever."],
        ['World tension is at a brink.', 'Are we not capable of coming to discourse? To compromise?', 'Even my own sibling, the Hungarian queen, refuses to back down...']
      ]
    }
  });
  const clipUrl = (character, index) => 'assets/audio/chatter/' + character.file + (character.clipNumbers?.[index] ?? index + 1) + '.' + (character.extension || 'mp3') + (
    character.file === 'Wojciech' ? '?v=20261126-wojciech-' + (index + 1)
    : character.file === 'WojciechFisherman' ? '?v=20261126-fisherman-' + (index + 1)
    : character.file === 'Lina' && (index === 3 || index === 4) ? '?v=20261103-new-lina' + (index + 1)
    : character.file === 'YoungFelicyta' && index === 3 ? '?v=20261123-new-youth-line-4' : '');
  const clipLoudness = new Map();
  // Measured on the decoded game recordings. Each row is in centiseconds:
  // clip duration followed by the speech onset for each caption, including the first.
  // Recheck the corresponding row whenever a recording or text split changes.
  const chatterCues = Object.freeze({
    'Dylan1.ogg':[1706,60,831,1461],
    'Dylan2.ogg':[1748,97,934],
    'Dylan3.ogg':[1768,62,556,1217],
    'Dylan4.ogg':[2366,46,1258,1688],
    'Dylan5.ogg':[1336,76,548],
    'Jeremiah1.mp3':[1520,8,770],
    'Jeremiah2.mp3':[1736,10,1172],
    'Jeremiah3.mp3':[1512,11,721],
    'Jeremiah4.mp3':[1552,9,849],
    'Jeremiah5.mp3':[1720,11,930],
    'Maria1.mp3':[1224,12,837],
    'Maria2.mp3':[1016,11,703],
    'Maria3.mp3':[1640,16,832],
    'Maria4.mp3':[1584,15,823],
    'Maria5.mp3':[1600,17,915],
    'Heyward1.mp3':[1160,14,310],
    'Heyward2.mp3':[1504,13,504],
    'Heyward3.mp3':[1856,7,681,1518],
    'Heyward4.mp3':[1384,4,808],
    'Heyward5.mp3':[1440,11,536,1126],
    'Rivera1.mp3':[1064,20,337,848],
    'Rivera2.mp3':[944,13,584],
    'Rivera3.mp3':[808,17,257],
    'Rivera4.mp3':[1416,9,295,730],
    'Rivera5.mp3':[1192,13,472,773],
    'Bobby1.mp3':[1344,17,594],
    'Bobby2.mp3':[1040,2,414],
    'Bobby3.mp3':[1552,16,835],
    'Bobby4.mp3':[1736,14,685,1026],
    'Bobby5.mp3':[1136,11,556],
    'Lydia1.mp3':[1312,11,233,816],
    'Lydia2.mp3':[1688,15,602,1257],
    'Lydia3.mp3':[1520,10,591,1226],
    'Lydia4.mp3':[1240,28,439,821],
    'Lydia5.mp3':[1720,9,883,1265],
    'Chingachlook1.mp3':[1424,10,321,789,1224],
    'Chingachlook2.mp3':[1152,11,581,865],
    'Chingachlook3.mp3':[1640,10,297,718,1337],
    'Chingachlook4.mp3':[1616,10,570,986],
    'Chingachlook5.mp3':[1512,18,782,1310],
    'Phil1.mp3':[1824,20,551,1236],
    'Phil2.mp3':[1168,9,307,799],
    'Phil3.mp3':[1488,13,366,1296],
    'Phil4.mp3':[824,2,262,523],
    'Phil5.mp3':[1784,3,256,985,1397],
    'Mark1.mp3':[472,19],
    'Mark2.mp3':[1408,19,506,899,1162],
    'Mark3.mp3':[1288,7,387,1105],
    'Mark4.mp3':[1448,8,375,990],
    'Mark5.mp3':[832,10,305],
    'Isaac1.mp3':[1100,9,628],
    'Isaac2.mp3':[1307,37,578,998],
    'Isaac3.mp3':[1370,23,341,801,1121],
    'Isaac4.mp3':[999,17,515],
    'Isaac5.mp3':[1133,20,277,809],
    'Jake1.mp3':[1584,6,730,1058],
    'Jake2.mp3':[1120,10,444,830],
    'Jake3.mp3':[1120,7,852],
    'Jake4.mp3':[1376,5,716,1037],
    'Jake5.mp3':[1480,7,736,1118],
    'Juan1.mp3':[824,11,431],
    'Juan2.mp3':[792,11,336],
    'Juan3.mp3':[1648,4,426,1083],
    'Juan4.mp3':[1608,3,593,875],
    'Juan5.mp3':[1248,7,554,860],
    'Chris1.mp3':[992,15,519],
    'Chris2.mp3':[880,14,374],
    'Chris3.mp3':[1376,3,349,845,1019],
    'Chris4.mp3':[1496,6,648,1174],
    'Chris5.mp3':[1632,9,361,998,1301],
    'Jimmy1.mp3':[664,12,433],
    'Jimmy2.mp3':[1360,11,510,914],
    'Jimmy3.mp3':[1504,10,487,828,1178],
    'Jimmy4.mp3':[1320,12,705],
    'Jimmy5.mp3':[1960,9,490,1090,1581],
    'Santiago1.mp3':[1064,9,592,933],
    'Santiago2.mp3':[720,8,314],
    'Santiago3.mp3':[928,4,209,621],
    'Santiago4.mp3':[1376,10,458],
    'Santiago5.mp3':[648,7,241],
    'Rozsi1.mp3':[1056,11],
    'Rozsi2.mp3':[896,2],
    'Rozsi3.mp3':[1008,8,423],
    'Rozsi4.mp3':[1072,12,351,596],
    'Rozsi5.mp3':[600,13],
    'Alexander1.mp3':[1056,19],
    'Alexander2.mp3':[1152,2,101,218,308,437,573,839],
    'Alexander3.mp3':[1200,2,207,593],
    'Alexander4.mp3':[1664,9,285,673,1247],
    'Alexander5.mp3':[888,9,340],
    'Marie1.mp3':[1328,3,487],
    'Marie2.mp3':[1048,1,491],
    'Marie3.mp3':[1600,12,148,758,1434],
    'Marie4.mp3':[1680,2,920,1146,1475],
    'Marie5.mp3':[1432,3,1076],
    'Kvetka1.mp3':[1224,9,747],
    'Kvetka2.mp3':[1280,21,565,888],
    'Kvetka3.mp3':[1576,14,604,807,1341],
    'Kvetka4.mp3':[920,10,366],
    'Kvetka5.mp3':[904,7,618],
    'Henry1.mp3':[1104,7,602,796],
    'Henry2.mp3':[1632,6,409,1043],
    'Henry3.mp3':[1664,2,550,918,1109],
    'Henry4.mp3':[1240,11,369,778],
    'Henry5.mp3':[2008,18,343,839,1133,1714],
    'Kazumi1.mp3':[1104,11,382],
    'Kazumi2.mp3':[1328,9,444,1156],
    'Kazumi3.mp3':[1688,11,436,1176],
    'Kazumi4.mp3':[1328,10,102,434,744,1148],
    'Kazumi5.mp3':[1768,9,531,773,859,986,1171],
    'Alondra1.mp3':[568,10,316],
    'Alondra2.mp3':[616,24,412],
    'Alondra3.mp3':[1280,13,201,560,956],
    'Alondra4.mp3':[1344,12,357,702,1114],
    'Alondra5.mp3':[1256,14,167,418,716,963],
    'Zsofia1.mp3':[632,5,177],
    'Zsofia2.mp3':[1032,6,326,701],
    'Zsofia3.mp3':[1152,3,321,641,908],
    'Zsofia4.mp3':[1264,2,315,730,1089],
    'Zsofia5.mp3':[1464,16,297,704,1084,1312],
    'Carolyn1.mp3':[1632,10,399,816,1211],
    'Carolyn2.mp3':[1784,35,511,803,1212,1495],
    'Carolyn3.mp3':[1280,24,477,762,1046],
    'Carolyn4.mp3':[1048,32,282,684],
    'Carolyn5.mp3':[1160,11,293,592,918],
    'Howard1.mp3':[1263,80,644],
    'Howard2.mp3':[845,59,286,463,676],
    'Howard3.mp3':[1383,80,301,588,888,1249],
    'Howard4.mp3':[872,9,431,660],
    'Howard5.mp3':[934,19,390,733],
    'Maja1.mp3':[544,23,279],
    'Maja2.mp3':[912,2,433],
    'Maja3.mp3':[912,13,471],
    'Maja4.mp3':[1048,20,416],
    'Maja5.mp3':[840,3,412],
    'Lina1.mp3':[856,2,247,404,691],
    'Lina2.mp3':[736,18,273,492],
    'Lina3.mp3':[664,19,243,339],
    'Lina4.mp3':[1192,11,288,647,817,1009],
    'Lina5.mp3':[1280,6,265,556,786,1109],
    'Anne1.mp3':[960,9,205,413,542,748],
    'Anne2.mp3':[936,5,141,476,679],
    'Anne3.mp3':[800,20,219,519],
    'Anne4.mp3':[976,5,406,650],
    'Anne5.mp3':[1488,14,302,535,793,1157],
    'Makenna1.mp3':[808,5,215,445],
    'Makenna2.mp3':[1088,10,220,534,670],
    'Makenna3.mp3':[1016,9,242,592],
    'Makenna4.mp3':[1000,10,234,671],
    'Makenna5.mp3':[800,2,280,580],
    'Johnathan1.mp3':[960,8,228,472,679],
    'Johnathan2.mp3':[1016,9,205,521,808],
    'Johnathan3.mp3':[1368,17,279,650,968],
    'Johnathan4.mp3':[1560,3,344,703,891,1240],
    'Johnathan5.mp3':[1088,15,255,506,757,927],
    'Anicka1.mp3':[1216,10,396,1024],
    'Anicka2.mp3':[648,16],
    'Anicka3.mp3':[264,6],
    'Anicka4.mp3':[1024,20,516,801],
    'Anicka5.mp3':[1104,12,517,756],
    'Ali1.mp3':[1776,10,964],
    'Ali2.mp3':[1352,9],
    'Ali3.mp3':[1408,13],
    'Ali4.mp3':[992,12],
    'Ali5.mp3':[1168,6],
    'BhAnicka1.mp3':[992,18],
    'BhAnicka2.mp3':[1464,7,848],
    'BhAnicka3.mp3':[1728,13,856],
    'BhAnicka4.mp3':[1128,7,785],
    'BhAnicka5.mp3':[1768,9,742],
    'SelvaAnicka1.mp3':[1584,10,673],
    'SelvaAnicka2.mp3':[1369,11],
    'SelvaAnicka3.mp3':[1792,15,783],
    'SelvaAnicka4.mp3':[1448,14,729],
    'SelvaAnicka5.mp3':[2376,21,1049],
    'RozsiZsofia3.mp3':[2334,8,705,1258,2057],
    'RozsiZsofia4.mp3':[1271,9,710],
    'RozsiZsofia5.mp3':[3023,10,888,1538,2242],
    'Taylor1.mp3':[1400,8,1056],
    'Taylor2.mp3':[1040,9,732],
    'Taylor3.mp3':[1200,21,863],
    'Taylor4.mp3':[1648,20,1168],
    'Taylor5.mp3':[1736,13,841,1362],
    'Achille1.mp3':[1032,10,627],
    'Achille2.mp3':[1552,18,474],
    'Achille3.mp3':[1872,12,810,1677],
    'Achille4.mp3':[1432,14,540],
    'Achille5.mp3':[1480,12,848],
    'AgentK1.mp3':[1312,9,708],
    'AgentK2.mp3':[1760,9,695,1103],
    'AgentK3.mp3':[1552,12,667,1191],
    'AgentK4.mp3':[1512,13,739],
    'AgentK5.mp3':[1488,6,883],
    'MajaUniversity1.mp3':[1400,9,636],
    'MajaUniversity2.mp3':[1664,8,709,1005,1300],
    'MajaUniversity3.mp3':[1712,16,969],
    'MajaUniversity4.mp3':[1576,3,901],
    'MajaUniversity5.mp3':[2456,16,632,1225,1832],
    'AlondraMerc1.mp3':[768,96],
    'AlondraMerc2.mp3':[640,98],
    'AlondraMerc3.mp3':[744,62],
    'AlondraMerc4.mp3':[800,21],
    'AlondraMerc5.mp3':[952,108],
    'Francisek1.mp3':[1192,8,659],
    'Francisek2.mp3':[1576,11,487,1129],
    'Francisek3.mp3':[1304,9,493],
    'Francisek4.mp3':[1240,6],
    'Francisek5.mp3':[1352,14,567,933],
    'FelicytaUni1.mp3':[1672,14,727],
    'FelicytaUni2.mp3':[1224,9],
    'FelicytaUni3.mp3':[1304,19,557],
    'FelicytaUni4.mp3':[1480,7,661],
    'FelicytaUni5.mp3':[1920,14,970],
    'Louis1.mp3':[1704,8,832],
    'Louis2.mp3':[1016,22,391],
    'Louis3.mp3':[808,8,620],
    'Louis4.mp3':[1048,4,688],
    'Louis5.mp3':[1224,17,543],
    'Hugh1.mp3':[1166,16,803],
    'Hugh2.mp3':[1832,18,1096],
    'Hugh3.mp3':[1304,13,587],
    'Hugh4.mp3':[1867,19,946],
    'Hugh5.mp3':[1923,15,1195],
    'Chloe1.mp3':[1296,10,572],
    'Chloe2.mp3':[1184,2,334],
    'Chloe3.mp3':[1376,3,598],
    'Chloe4.mp3':[1472,11,456,966],
    'Chloe5.mp3':[1240,3,763],
    'Hsieh1.mp3':[1680,12,283,555,836],
    'Hsieh2.mp3':[840,20,342,546],
    'Hsieh3.mp3':[2592,13,590,903,1468,1765,2063],
    'Hsieh4.mp3':[2200,11,373,1347,1895],
    'Hsieh5.mp3':[1760,5,413,1019,1341],
    'LiHua1.mp3':[1816,19,519,1396],
    'LiHua2.mp3':[1560,8,806],
    'LiHua3.mp3':[1560,11,858],
    'LiHua4.mp3':[824,9,251,470],
    'LiHua5.mp3':[1224,7,407],
    'Jakob1.mp3':[1712,14,427,709,992,1372],
    'Jakob2.mp3':[944,12,634],
    'Jakob3.mp3':[1688,3,231,885],
    'Jakob4.mp3':[2192,6,729,1641],
    'Jakob5.mp3':[1296,9,295,554,1126],
    'Abed1.mp3':[640,7],
    'Abed2.mp3':[1120,11,253,482,821],
    'Abed3.mp3':[832,7,374],
    'Abed4.mp3':[608,13],
    'Abed5.mp3':[1480,11,715],
    'MakennaBC1.mp3':[2056,13,452,1095,1379,1839],
    'MakennaBC2.mp3':[2288,4,259,755,1169,1566,1854],
    'MakennaBC3.mp3':[2976,27,320,704,1204,1704,2190],
    'MakennaBC4.mp3':[3112,20,450,1095,1709,2077,2501],
    'MakennaBC5.mp3':[2016,2,380,879,1130,1484],
    'Jaime1.mp3':[1016,8,344,658],
    'Jaime2.mp3':[1704,17,748],
    'Jaime3.mp3':[648,13],
    'Jaime4.mp3':[1576,10,356,726,1053],
    'Jaime5.mp3':[2200,11,945,1414],
    'Oktai1.mp3':[2648,5,321,740,1161,1978],
    'Oktai2.mp3':[1776,12,898],
    'Oktai3.mp3':[2552,7,666,1353,2048],
    'Oktai4.mp3':[1912,11,1101],
    'Oktai5.mp3':[1424,12,897],
    'JimmyCyn1.mp3':[904,13,634],
    'JimmyCyn2.mp3':[1400,14,715],
    'JimmyCyn3.mp3':[1288,11,773],
    'JimmyCyn4.mp3':[2160,13,608,1064,1632],
    'JimmyCyn5.mp3':[1392,5,615,1053],
    'JorgeElViaje1.mp3':[1728,3,187,1016],
    'JorgeElViaje2.mp3':[1688,15,727,1086],
    'JorgeElViaje3.mp3':[1752,13,621,1159,1383],
    'JorgeElViaje4.mp3':[1912,12,568,919,1558],
    'JorgeElViaje5.mp3':[2024,9,546,1053,1596],
    'AnneAnarchist1.mp3':[1688,11,420,1173],
    'AnneAnarchist2.mp3':[1184,26,368,751],
    'AnneAnarchist3.mp3':[1216,11,569],
    'AnneAnarchist4.mp3':[1104,3,481,979],
    'AnneAnarchist5.mp3':[1720,9,675,1337],
    'JorgeRev1.mp3':[2896,12,656,1062,1663,2062],
    'JorgeRev2.mp3':[3000,5,1041,1756,2214],
    'JorgeRev3.mp3':[2376,12,591,1212,1805],
    'JorgeRev4.mp3':[2232,10,364,989,1466,2086],
    'JorgeRev5.mp3':[2160,9,336,1216],
    'SantiagoGen1.mp3':[1248,4,353],
    'SantiagoGen2.mp3':[1360,8,741],
    'SantiagoGen3.mp3':[1856,25,593,1076],
    'SantiagoGen4.mp3':[1384,9,709],
    'SantiagoGen5.mp3':[2304,15,538,1356,1934],
    'RiveraRev1.mp3':[1080,12,763],
    'RiveraRev2.mp3':[1928,4,985],
    'RiveraRev3.mp3':[1792,5,135,493,1103],
    'RiveraRev4.mp3':[2712,7,604,962,1456,2041],
    'RiveraRev5.mp3':[1960,10,424,952,1376],
    'AnneRev1.mp3':[1696,3,350,1150],
    'AnneRev2.mp3':[1984,2,680,984,1661],
    'AnneRev3.mp3':[2792,21,986,2001],
    'AnneRev4.mp3':[2008,11,642,1273],
    'AnneRev5.mp3':[1600,13,667],
    'Jose1.mp3':[1992,15,451,1186,1665],
    'Jose2.mp3':[1296,12,929],
    'Jose3.mp3':[1800,7,853,1392],
    'Jose4.mp3':[2480,19,811,1899],
    'Jose5.mp3':[2400,17,600,1391],
    'Sofia1.mp3':[984,2,391],
    'Sofia2.mp3':[872,10,705],
    'Sofia3.mp3':[1128,85],
    'Sofia4.mp3':[1136,13,390],
    'Sofia5.mp3':[1352,9,1088],
    'DonJulio1.mp3':[2032,4,332,1209],
    'DonJulio2.mp3':[2600,3,515,1284,1640,2335],
    'DonJulio3.mp3':[2592,3,598,1118,1747],
    'DonJulio4.mp3':[1712,6,537,1016],
    'DonJulio5.mp3':[2320,12,953,1169,1298,1914],
    'Sebastian1.mp3':[1904,3,318,980,1414],
    'Sebastian2.mp3':[2584,4,703,969,1506,1990],
    'Sebastian3.mp3':[1864,8,697,1624],
    'Sebastian4.mp3':[1512,15,533,820],
    'Sebastian5.mp3':[3320,8,884,1701,2327,2776,2970],
    'MarkMenz1.m4a':[1159,28],
    'MarkMenz2.m4a':[796,57],
    'MarkMenz3.m4a':[1245,39,695,901],
    'MarkMenz4.m4a':[971,72],
    'MarkMenz5.m4a':[659,36],
    'Boleslaw1.mp3':[1320,4,515],
    'Boleslaw2.mp3':[936,6,480],
    'Boleslaw3.mp3':[1424,13,554],
    'Boleslaw4.mp3':[1944,9,375,757,1662],
    'Boleslaw5.mp3':[2024,9,865],
    'KvetkaUkulele1.mp3':[976,11],
    'KvetkaUkulele2.mp3':[808,11,355],
    'KvetkaUkulele3.mp3':[1144,9,488],
    'KvetkaUkulele4.mp3':[1392,11,746],
    'KvetkaUkulele5.mp3':[1096,12,310,751],
    'Wojciech1.mp3':[1688,18,762],
    'Wojciech2.mp3':[1032,11,499],
    'Wojciech3.mp3':[1336,28,440,980],
    'Wojciech4.mp3':[880,10,475],
    'Wojciech5.mp3':[1560,10,886],
    'RozsiYouth1.mp3':[984,11],
    'RozsiYouth2.mp3':[1296,11,832],
    'RozsiYouth3.mp3':[744,9],
    'RozsiYouth4.mp3':[1856,10,738,1258],
    'RozsiYouth5.mp3':[1448,12,843],
    'YoungZsofia1.mp3':[952,7,720],
    'YoungZsofia2.mp3':[976,9,685],
    'YoungZsofia3.mp3':[1072,10,605],
    'YoungZsofia4.mp3':[1536,11,578],
    'YoungZsofia5.mp3':[1296,9,697],
    'WojciechFisherman1.mp3':[1192,10,686],
    'WojciechFisherman2.mp3':[1784,18,1098],
    'WojciechFisherman3.mp3':[1048,20,696],
    'WojciechFisherman4.mp3':[1840,18,966],
    'WojciechFisherman5.mp3':[1584,8,683],
    'Sebastyen1.mp3':[736,13],
    'Sebastyen2.mp3':[784,9,404],
    'Sebastyen3.mp3':[1416,7,428,1110],
    'Sebastyen4.mp3':[1224,8,858],
    'Sebastyen5.mp3':[1320,11,480],
    'YoungKvetka1.mp3':[628,3],
    'YoungKvetka2.mp3':[1390,18,697],
    'YoungKvetka3.mp3':[714,14],
    'YoungKvetka4.mp3':[1224,13,493],
    'YoungKvetka5.mp3':[1648,4,543,1111],
    'YoungFelicyta1.mp3':[633,12],
    'YoungFelicyta2.mp3':[732,15],
    'YoungFelicyta3.mp3':[889,16],
    'YoungFelicyta4.mp3':[1100,12],
    'YoungFelicyta5.mp3':[1030,21,433],
    'FelicytaKvetka1.mp3':[2611,3,507,1052,2043],
    'FelicytaKvetka2.mp3':[1342,8,466,935],
    'FelicytaKvetka3.mp3':[2008,21,748,1546],
    'FelicytaKvetka4.mp3':[1640,5,436,969],
    'FelicytaKvetka5.mp3':[2510,5,758,1622],
    'Felicyta1.mp3':[936,2,175,419,643],
    'Felicyta2.mp3':[768,9,350],
    'Felicyta3.mp3':[1416,9,602],
    'Felicyta4.mp3':[1680,18,220,652],
    'Felicyta5.mp3':[1200,12,279,676],
  });
  function captionBoundaries(parts, duration, levels, levelSeconds){
    if(parts.length < 2 || !Number.isFinite(duration) || duration <= 0) return [];
    const weights = parts.map(part => {
      const text = typeof part === 'string' ? part : String(part?.text || '');
      return Math.max(1, (text.match(/\S+/g) || []).length + (text.match(/[.!?…;:]/g) || []).length * .65);
    });
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    const voiced = [...levels].filter(value => value > .008).sort((a,b) => a-b);
    const floor = voiced.length ? Math.max(.007, voiced[Math.floor(voiced.length * .55)] * .26) : .01;
    const boundaries = [];
    let elapsed = 0;
    for(let index=0; index<parts.length-1; index++){
      elapsed += weights[index];
      const expected = duration * elapsed / total;
      const left = Math.max(boundaries.at(-1) + .28 || .28, expected - Math.min(1.6,duration*.09));
      const right = Math.min(duration - (parts.length-index-1)*.28, expected + Math.min(1.6,duration*.09));
      let chosen = expected, best = Infinity;
      if(right > left && levels.length){
        for(let sample=Math.ceil(left/levelSeconds); sample<=Math.floor(right/levelSeconds); sample++){
          const time = sample * levelSeconds;
          const neighborhood = levels.slice(Math.max(0,sample-2),Math.min(levels.length,sample+3));
          const energy = neighborhood.reduce((sum,value)=>sum+value,0)/Math.max(1,neighborhood.length);
          const distance = Math.abs(time-expected)/Math.max(.5,right-left);
          const score = energy / floor + distance * .65;
          if(score < best){best=score;chosen=time;}
        }
      }
      boundaries.push(Math.max(left,Math.min(right,chosen)));
    }
    return boundaries;
  }
  let boleslawLoudness = null;
  async function measureChatterLoudness(url){
    if(!clipLoudness.has(url)) clipLoudness.set(url,(async function(){
      const ctx=getAudioCtx();
      const response=await fetch(url);
      if(!response.ok) throw new Error('Chatter audio unavailable');
      const decoded=await ctx.decodeAudioData(await response.arrayBuffer());
      const samples=decoded.getChannelData(0), step=32;
      const block=Math.max(1,Math.floor(decoded.sampleRate*.08/step));
      const voiced=[];
      for(let start=0;start<samples.length;start+=block*step){
        let sum=0,count=0;
        for(let j=start;j<Math.min(samples.length,start+block*step);j+=step){sum+=samples[j]*samples[j];count++;}
        const rms=Math.sqrt(sum/Math.max(1,count));
        if(rms>.008) voiced.push(rms);
      }
      if(!voiced.length) return 0;
      voiced.sort((a,b)=>a-b);
      return voiced[Math.floor(voiced.length*.65)];
    })().catch(()=>0));
    return clipLoudness.get(url);
  }
  function boleslawReferenceLoudness(){
    if(!boleslawLoudness) boleslawLoudness=Promise.all(
      [1,2,3,4,5].map(i=>measureChatterLoudness('assets/audio/chatter/Boleslaw'+i+'.mp3'))
    ).then(levels=>{
      const valid=levels.filter(level=>level>0).sort((a,b)=>a-b);
      return valid.length ? valid[Math.floor(valid.length/2)] : 0;
    });
    return boleslawLoudness;
  }
  let used = new Set(), failed = new Set(), current = null, panel = null;
  let eligibleNow = [];
  const MIN_CHATTER_GAP_MS = 30000;
  const MULTIPLAYER_CHATTER_GAP_MS = MIN_CHATTER_GAP_MS;
  let quietSince = Date.now(), nextAt = quietSince + MIN_CHATTER_GAP_MS, matchId = '';
  let voiceCount = 0;
  let hideAt = 0;
  function positionPanel(){
    if(!panel || panel.hidden) return;
    const anchor = document.querySelector('#s-game .codex-v19-command');
    const rect = anchor?.getBoundingClientRect();
    if(rect && rect.width > 0 && rect.height > 0){
      panel.style.right = (Math.max(10, window.innerWidth - rect.right) + 10) + 'px';
      panel.style.bottom = Math.max(12, Math.min(window.innerHeight - panel.offsetHeight - 10,
        window.innerHeight - rect.top + 12)) + 'px';
    }
  }
  function stop(){
    if(current){
      const old = current;
      current = null;
      old.audio.pause();
      if(old.captionTimer) clearTimeout(old.captionTimer);
      old.cleanupAudio?.();
      old.audio.removeAttribute('src');
      old.audio.load();
      nextAt = Math.max(nextAt, Date.now() + (old.multiplayer ? MULTIPLAYER_CHATTER_GAP_MS : MIN_CHATTER_GAP_MS));
    }
    if(panel && !panel.hidden && !hideAt){
      panel.style.opacity = '0';
      hideAt = Date.now() + 400;
    }
  }
  function activity(){ quietSince = Date.now(); }
  function reset(){
    stop(); used = new Set(); failed = new Set(); eligibleNow = []; matchId = '';
    quietSince = Date.now(); nextAt = quietSince + MIN_CHATTER_GAP_MS;
  }
  function trackVoice(audio){
    stop(); activity(); voiceCount++;
    let finished = false;
    const end = function(){
      if(finished) return;
      finished = true; voiceCount = Math.max(0, voiceCount - 1); quietSince = Date.now();
    };
    audio.addEventListener('ended', end, {once:true});
    audio.addEventListener('error', end, {once:true});
    audio.addEventListener('pause', end, {once:true});
    return end;
  }
  function snapshot(){
    const g = window.getFateGameState?.();
    const screen = document.getElementById('s-game');
    const report = window.FatePhase7CurrentMultiplayerUi?.report?.();
    const localScreen = document.body.classList.contains('fate-authority-v3-single-player-active')
      ? window.FateAuthorityV3SinglePlayer?.currentScreen?.() : null;
    const local = localScreen?.view;
    const state = local?.state || g;
    const player = local ? local.playerIndex : (typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : 0);
    const cards = state?.board?.flat(3) || [];
    const eligibleCharacters = Object.entries(characters).filter(([, character]) =>
      character.requiresBoth
        ? (cards.some(c => c && !c.faceDown && String(c.id) === character.unionCardId)
          || character.requiresBoth.every(group => cards.some(c => c && !c.faceDown
          && (Array.isArray(group) ? group.includes(String(c.id)) : group === String(c.id)))))
        : cards.some(c => c && !c.faceDown && character.ids.has(String(c.id)))
    ).map(([key]) => key);
    const portraitCardIds = Object.fromEntries(eligibleCharacters.map(key=>[
      key,
      String(cards.find(c=>c && !c.faceDown && characters[key].ids.has(String(c.id)))?.id || '')
    ]));
    const now = Date.now();
    // Only major presentations and voices restart the quiet interval.
    // Card browsing, targeting, placement, and UI sounds do not affect it.
    const locks = ['_cinematicUiLockUntil','_effectActivationPresentationLockUntil','_postConsolidationFateFeedbackUntil','_coordinatorSignatureUntil'];
    const busy = voiceCount > 0 || locks.some(key => Number(g?.[key]) > now)
      || window.isMoraleCalculationPresentationActive?.()
      || g?.consolidating || (report?.active && report.consolidationActive)
      || document.body.classList.contains('cinematic-lock')
      || !!document.querySelector('.cc-overlay-v2, .effect-activation-cinematic, .morale-cycle-resolution-reveal, .consolidation-cinematic-overlay');
    const audio = typeof fateAudioReport === 'function' ? fateAudioReport() : {chatterVolume:1, masterVolume:1};
    const privacyDisabled = !!window.FatePrivacyPolicy?.chatterDisabled?.();
    return {
      matchId:local?.state.matchId || (report?.active ? report.matchId : ''),
      multiplayer:!!(report?.active && report.matchId && !local),
      majorPresentation:!!busy,
      // Board activity gates new chatter, but only consolidation interrupts a line.
      interrupt:!!(g?.consolidating || (report?.active && report.consolidationActive)
        || document.querySelector('.cc-overlay-v2:not(.effect-activation-cinematic), .consolidation-cinematic-overlay')),
      inactive:privacyDisabled || !screen?.classList.contains('active') || document.hidden || !!state?.outcome || !!g?._phase7Outcome,
      ready:!!(screen?.classList.contains('active') && !screen.classList.contains('spectator-mode')
        && !screen.classList.contains('warfront-team-spectator') && g?._onlineRole !== 'spectator'
        && !document.hidden && (local ? state.activePlayer : g?.currentPlayer) === player
        && (state.phase || 'main') === 'main' && !state.outcome && !g?._phase7Outcome
        && eligibleCharacters.length > 0 && !busy && !privacyDisabled),
      eligibleCharacters,
      portraitCardIds,
      volume:Math.min(1, Math.max(0, (audio.chatterVolume ?? audio.voiceVolume ?? 1) * audio.masterVolume))
    };
  }
  function ensurePanel(){
    if(panel) return;
    panel = document.createElement('aside');
    panel.id = 'fate-idle-chatter'; panel.hidden = true;
    panel.setAttribute('aria-label', 'Character chatter');
    panel.innerHTML = '<div class="chatter-portrait"><img src="pfp/pfp2.png" alt=""></div><div class="chatter-copy"><div class="chatter-name">Anicka Konvicka</div><p aria-live="polite"></p><div class="chatter-rule" aria-hidden="true"></div></div>';
    document.body.appendChild(panel);
  }
  function start(choice, volume){
    if(window.FatePrivacyPolicy?.chatterDisabled?.() || window.FatePrivacyPolicy?.chatterClipDisabled?.(choice?.key)) return;
    ensurePanel();
    const character = characters[choice.characterKey];
    const captionText = part => typeof part === 'string' ? part : String(part?.text || '');
    function updateCaption(part){
      const speaker = typeof part === 'string' ? '' : String(part?.speaker || '');
      const portrait = panel.querySelector('img');
      portrait.src = character.speakerPortraits?.[speaker]
        || character.portraitsById?.[snapshot().portraitCardIds?.[choice.characterKey]]
        || character.portrait;
      const crop = character.speakerCrops?.[speaker];
      portrait.classList?.toggle?.('chatter-pair-left', crop === 'left');
      portrait.classList?.toggle?.('chatter-pair-right', crop === 'right');
      panel.querySelector('.chatter-name').textContent = character.speakerNames?.[speaker] || character.name;
      panel.querySelector('p').textContent = captionText(part);
    }
    const url = clipUrl(character, choice.index);
    const audio = new Audio(url);
    const parts = character.clips[choice.index];
    const sheet = chatterCues[url.split('?')[0].split('/').pop()];
    const run = {audio, key:choice.key, multiplayer:snapshot().multiplayer, started:false, requestedAt:Date.now(), captionIndex:-1};
    current = run; audio.volume = Math.min(1, volume);
    audio.muted = volume <= 0;
    try{
      const ctx=getAudioCtx(),source=ctx.createMediaElementSource(audio),gain=ctx.createGain();
      const limiter=ctx.createDynamicsCompressor();
      limiter.threshold.value=-7;limiter.knee.value=5;limiter.ratio.value=10;
      limiter.attack.value=.004;limiter.release.value=.16;
      source.connect(gain);gain.connect(limiter);limiter.connect(ctx.destination);
      run.cleanupAudio=()=>{source.disconnect();gain.disconnect();limiter.disconnect();};
      Promise.all([measureChatterLoudness(url),boleslawReferenceLoudness()])
        .then(([level,reference])=>{
          if(current!==run) return;
          if(level && reference) gain.gain.setTargetAtTime(Math.max(.4,Math.min(2.8,reference/level)),ctx.currentTime,.08);
        }).catch(()=>{});
    }catch(e){window.applyCardVoiceGain?.(audio,[...character.ids][0]);}
    function fail(error){
      if(current !== run) return;
      // Autoplay denial is retryable after user input; corrupt/missing clips are skipped.
      if(error?.name !== 'NotAllowedError' && !used.has(choice.key)) failed.add(choice.key);
      stop();
    }
    audio.addEventListener('playing', function(){
      if(current !== run) return;
      run.waiting = false;
      if(run.started) return updateCaptionAtPlaybackTime();
      run.started = true;
      hideAt = 0;
      panel.hidden = true;
      // Pick one timeline before showing any text. A delayed gain calculation
      // must never replace it or roll the dialogue back to a previous speaker.
      if(sheet?.length === parts.length+1 && (!Number.isFinite(audio.duration) || audio.duration <= 0 ||
          Math.abs(audio.duration - sheet[0]/100) < .25)){
        // Allow for the initial panel fade, then just a short reading lead.
        run.onsets = sheet.slice(1).map((cs,i)=>Math.max(0,cs/100 - (i === 0 ? .12 : .06)));
      }
      updateCaptionAtPlaybackTime();
    });
    function updateCaptionAtPlaybackTime(){
      if(current !== run || !run.started) return;
      if(run.captionTimer){
        clearTimeout(run.captionTimer);
        run.captionTimer = null;
      }
      // Uncatalogued or replaced clips still get captions on the media clock.
      if(!run.onsets && Number.isFinite(audio.duration) && audio.duration > 0){
        run.onsets = [0, ...captionBoundaries(parts, audio.duration, [], .08)];
      }
      const position = audio.currentTime;
      let index = -1;
      const onsets = run.onsets || [0];
      while(index+1 < onsets.length && position >= onsets[index+1]) index++;
      if(index !== run.captionIndex){
        run.captionIndex = index;
        if(index < 0) panel.hidden = true;
        else {
          updateCaption(parts[index]);
          if(panel.hidden){
            panel.style.opacity = '0';
            panel.hidden = false;
            positionPanel();
            panel.style.opacity = '1';
          }
        }
      }
      // Only wake at the next cue. Re-read currentTime on wake so buffering
      // cannot advance captions, and catch up in one step after a slow frame.
      const next = onsets[index+1];
      if(next !== undefined && !run.waiting && !audio.paused && !audio.seeking && audio.playbackRate > 0){
        const delay = (next - position) * 1000 / audio.playbackRate;
        run.captionTimer = setTimeout(updateCaptionAtPlaybackTime, Math.max(16, delay));
      }
    }
    audio.addEventListener('waiting', function(){
      if(current !== run) return;
      run.waiting = true;
      if(run.captionTimer) clearTimeout(run.captionTimer);
      run.captionTimer = null;
    });
    audio.addEventListener('ratechange', updateCaptionAtPlaybackTime);
    audio.addEventListener('timeupdate', updateCaptionAtPlaybackTime);
    audio.addEventListener('seeked', updateCaptionAtPlaybackTime);
    audio.addEventListener('ended', function(){
      if(current !== run) return;
      used.add(choice.key);
      stop();
    }, {once:true});
    audio.addEventListener('error', fail, {once:true});
    try { audio.play()?.catch(fail); } catch(error) { fail(error); }
  }
  function tick(){
    const s = snapshot(), now = Date.now();
    eligibleNow = s.eligibleCharacters;
    if(hideAt && now >= hideAt){panel.hidden = true; hideAt = 0;}
    positionPanel();
    if(s.matchId && s.matchId !== matchId){reset(); matchId = s.matchId;}
    if(s.majorPresentation) activity();
    if(s.interrupt || s.inactive){stop(); return;}
    if(current){
      current.audio.volume = Math.min(1, s.volume);
      current.audio.muted = s.volume <= 0;
      if(now - current.requestedAt > 120000 || (!current.started && now - current.requestedAt > 10000)) stop();
      return;
    }
    if(!s.ready) return;
    if(now - quietSince < 8000 || now < nextAt) return;
    const remaining = s.eligibleCharacters.flatMap(characterKey =>
      characters[characterKey].clips.flatMap((clip, index) => clip ? [{characterKey, index, key:characterKey + ':' + index}] : [])
    ).filter(choice => !used.has(choice.key) && !failed.has(choice.key)
      && !window.FatePrivacyPolicy?.chatterClipDisabled?.(choice.key));
    if(remaining.length){
      const choice = remaining[Math.floor(Math.random() * remaining.length)];
      if(s.multiplayer){
        // Only the active seat proposes; neither client plays until the server echoes it.
        nextAt = now + 3000;
        window.fateAuthorityV3Beta?.sendChatter?.(choice.characterKey, choice.index);
      } else start(choice, s.volume);
    }
  }
  window.addEventListener('fate-v3-beta-message', event => {
    const message = event.detail;
    if(message?.kind !== 'idle-chatter' || window.FatePrivacyPolicy?.chatterDisabled?.()) return;
    const s = snapshot(), character = characters[message.characterKey];
    if(!s.multiplayer || String(message.matchId) !== String(s.matchId) || !character
      || !Number.isInteger(message.index) || !character.clips[message.index]) return;
    if(s.matchId !== matchId){reset(); matchId = s.matchId;}
    const key = message.characterKey + ':' + message.index;
    if(window.FatePrivacyPolicy?.chatterClipDisabled?.(key)) return;
    if(used.has(key)) return;
    used.add(key);
    nextAt = Date.now() + MULTIPLAYER_CHATTER_GAP_MS;
    // Hidden clients consume the shared selection without replaying it later.
    // Muted clients still show the chatter box and timed captions.
    if(s.inactive || s.interrupt || !s.eligibleCharacters.includes(message.characterKey)) return;
    stop();
    start({characterKey:message.characterKey,index:message.index,key}, s.volume);
  });
  window.FateIdleChatter = Object.freeze({reset, activity, trackVoice,
    clipsForCard:cardId => {
      const character = Object.values(characters).find(entry => entry.ids.has(String(cardId)));
      return character ? character.clips.flatMap((clip, index) => clip ? [clipUrl(character, index)] : []) : [];
    },
    report:() => ({
      used:used.size,
      remaining:eligibleNow.reduce((total, characterKey)=>total + characters[characterKey].clips.filter((clip, index)=>
        clip && !used.has(characterKey + ':' + index) && !failed.has(characterKey + ':' + index)
      ).length, 0),
      playing:!!current
    })});
  window.addEventListener('pagehide', stop);
  setInterval(tick, 250);
})();
