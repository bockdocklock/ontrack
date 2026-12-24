// Dublin High course list for the "Am I on track?" checker.
// Class names: Dublin High 2027-28 course request planning sheets (all four grades).
// UC/CSU area, subject and honors star: UC A-G Course List for Dublin High School, 2026-27, read Dec 23, 2026.
// Classes from earlier years: UC's 2024-25 list for Dublin High and the 2023-24 catalog.
// Graduation bucket and DHS weighting: DUSD Grades 9-12 Course Catalog 2023-24 (newest one that could be opened).
//
// Computer Science Essentials: the catalog and the 2027-28 planning sheets call it an elective, so it is one here.
// One recent transcript seems to list it under physical science, so the page says to ask the counselor.
//
// One class per line:  name | graduation bucket | UC area | UC subject | flags
// Buckets: eng math life phys world us civ econ art lang pe health elec, and ask = the student has to ask the counselor
// Flags:  w = weighted at Dublin High   u = UC honors point   s = one semester   r = can repeat for credit
//         d = two periods a day, 20 credits a year
//         p = new class, UC approval still pending   n = Dublin High lists it as college prep, but it was not on UC's 2026-27 list
const COURSE_TEXT = `
# English
English 1 | eng | B | eng |
English 1 Advanced | eng | B | eng |
English 1 Intensive | eng | B | eng |
English 2 | eng | B | eng |
English 2 Advanced | eng | B | eng |
English 2 Intensive | eng | B | eng |
English 3 | eng | B | eng |
English 3 Honors | eng | B | eng | wu
AP English Language | eng | B | eng | wu
AP English Literature | eng | B | eng | wu
Expository Writing | eng | B | eng |
English 4 | eng | B | eng |
African American Literature | eng | B | eng | s
Asian American Experience | eng | B | eng | s
Contemporary Issues through Science Fiction | eng | B | eng | s
Creative Writing | eng | B | eng | s
Deconstructing Race | eng | B | eng | s
Deconstructing Race and Gender | eng | | | p
Dystopian Literature | eng | B | eng | s
Film as Literature | eng | B | eng | s
Podcasting and Storytelling | eng | B | eng | s
ELD 1 | eng | | |
ELD 2 | eng | | |
ELD 3 | eng | B | eld |
ELD 4 | eng | B | eld |
# Math
Algebra 1 | math | C | alg1 |
Algebra 1A | math | C | alg1a |
Algebra 1B | math | C | alg1b |
Integrated Math 1 | math | C | int1 |
Integrated Math 2 | math | C | int2 |
Integrated Math 3 | math | C | int3 |
Geometry | math | C | geo |
Algebra 2 | math | C | alg2 |
Advanced Algebra 2 | math | C | alg2 |
Financial Applications | math | C | fin |
Trigonometry | math | C | adv |
Precalculus | math | C | adv |
Honors Precalculus | math | | | wp
AP Precalculus | math | C | adv | wu
Statistics | math | C | stat |
AP Statistics | math | C | stat | wu
Calculus | math | C | adv |
AP Calculus AB | math | C | adv | wu
AP Calculus BC | math | C | adv | wu
# Science
Biology | life | D | bio |
AP Biology | life | D | bio | wu
Chemistry | phys | D | chem |
Honors Chemistry | phys | D | chem | wu
AP Chemistry | phys | D | chem | wu
Physics in the Universe | phys | D | inter |
Honors Physics | phys | D | physics | wu
AP Physics C Mechanics | phys | D | physics | wu
Earth and Space Science | phys | D | inter |
AP Environmental Science | elec | D | inter | wu
Anatomy and Physiology | elec | D | bio |
Honors Anatomy and Physiology | elec | D | bio | wu
Biotechnology | elec | D | bio |
Forensic Science | elec | D | inter |
Marine Science | elec | D | inter |
Zoology | elec | D | bio | s
Environmental Sustainability | elec | D | inter |
Principles of Biomedical Science | elec | D | bio |
Human Body Systems | life | D | bio |
Honors Medical Interventions | life | D | bio | wu
Honors Biomedical Innovations | elec | D | bio | wu
# Social studies
World History | world | A | world |
AP World History | world | A | world | wu
U.S. History | us | A | us |
AP U.S. History | us | A | us | wu
Civics | civ | A | civ | s
AP Government and Politics | civ | A | civ | swu
Honors U.S. Government (We the People) | civ | | | wp
Economics | econ | G | g | s
AP Macroeconomics | econ | G | g | swu
AP Microeconomics | econ | G | g | swu
AP Human Geography | elec | A | world | wu
AP African American Studies | elec | A | us | wu
AP Psychology | elec | G | g | wu
Psychology | elec | G | g | s
Ethnic Studies | elec | G | g | s
Law and Society | elec | G | g | s
Personal Finance | elec | G | g | s
America in the 1960s | elec | | | sn
The Wild West | elec | G | g | s
World War II | elec | G | g | s
The Civil War in America | elec | G | g | s
# World language
Spanish 1 | lang | E | spanish1 |
Spanish 2 | lang | E | spanish2 |
Spanish 3 | lang | E | spanish3 |
Spanish 4 Honors | lang | E | spanish4 | wu
AP Spanish Language | lang | E | spanish4 | wu
Spanish for Heritage Speakers 1 | lang | E | spanish2 |
Spanish for Heritage Speakers 2 | lang | E | spanish4 |
French 1 | lang | E | french1 |
French 2 | lang | E | french2 |
French 3 | lang | E | french3 |
French 4 Honors | lang | E | french4 | wu
AP French | lang | E | french4 | wu
Mandarin 1 | lang | E | mandarin1 |
Mandarin 2 | lang | E | mandarin2 |
Mandarin 3 | lang | E | mandarin3 |
Mandarin 4 Honors | lang | E | mandarin4 | wu
Mandarin for Heritage Speakers 1 | lang | | mandarin1 | n
AP Chinese Language | lang | E | mandarin4 | wu
American Sign Language 1 | lang | E | asl1 |
American Sign Language 2 | lang | E | asl2 |
American Sign Language 3 | lang | E | asl3 |
American Sign Language 4 | lang | | asl4 | n
Honors American Sign Language 4 | lang | | asl4 | wp
# Arts
Drawing 1 | art | F | visual |
Two Dimensional Design | art | F | visual |
Intermediate Painting | art | | | sn
Sculpture and Ceramics | art | F | visual |
Graphic Publications (Yearbook) | art | F | visual | r
Honors Yearbook | art | | | wrp
Video Production 1 | art | F | visual |
Video Production 2 | art | F | visual |
Honors Video Production 3 | art | F | visual | wur
Honors Artist Portfolio | art | F | visual | wur
Honors Ceramics Portfolio | art | F | visual | wur
AP 2-D Art and Design | art | F | visual | wu
AP 3-D Art and Design | art | F | visual | wu
AP Drawing | art | F | visual | wu
Dance 1 | art | F | dance |
Dance 2 | art | F | dance | r
Dance 3 | art | F | dance | r
Honors Dance 4 | art | F | dance | wu
Honors Dance 5 | art | F | dance | wu
Drama 1 | art | F | theater |
Drama 2 | art | F | theater | r
Drama 3 Honors | art | F | theater | wu
Honors Drama 4 | art | F | theater | wu
Musical Theater | art | F | theater | r
Improvisation | art | F | theater | r
Concert Choir | art | F | music | r
Advanced Concert Choir | art | | | rn
Show Choir | art | F | music | r
Chamber Vocal Ensemble | art | F | music | r
Concert Band | art | F | music | r
Symphonic Band | art | F | music | r
Honors Jazz Ensemble | art | F | music | wur
Honors Wind Ensemble | art | F | music | wur
Jazz Ensemble | art | F | music | r
Wind Ensemble | art | F | music | r
Guitar 1 | art | F | music |
Guitar 2 | art | F | music | r
String Orchestra | art | F | music | r
Philharmonic Orchestra | art | F | music | r
Honors Chamber Orchestra | art | F | music | wur
Intro to Music Theory | art | | | sn
AP Music Theory | art | F | music | wu
Animation and Motion Graphics | art | F | visual | d
Video Game Art and Design | art | F | visual |
Fabrics and Fashion | art | F | visual |
Fashion and Interior Design | art | G | g |
Baking and Pastry | art | G | g |
Culinary Arts | art | G | g |
International Cuisine | art | G | g |
Catering | art | G | g | r
Honors Catering | art | G | g | wur
Child Growth and Development | art | G | g |
# PE and health
Freshman PE | pe | | |
PE, any class (full year) | pe | | | r
PE, any class (one semester) | pe | | | sr
Contemporary Health | health | G | g |
Fall sport | pe | | | srb
Winter sport | pe | | | srb
Spring sport | pe | | | srb
Marching band or color guard | pe | | | srb
# Computer science and engineering
AP Computer Science A | elec | C | cs | wu
AP Computer Science Principles | elec | D | other | wu
Computer Science Essentials | elec | D | other |
Cybersecurity | elec | D | other |
Intro to Engineering Design | elec | D | other |
Honors Principles of Engineering | elec | D | other | wu
Honors Digital Electronics | elec | D | other | wu
Computer Integrated Manufacturing | elec | D | other |
Honors Civil Engineering and Architecture | elec | D | other | w
Honors Aerospace Engineering | elec | D | other | wu
Engineering Capstone | elec | D | other | wu
# Other electives
AP Seminar | elec | B | eng | wu
AP Research | elec | G | g | wu
AVID 9 | elec | G | g |
AVID 10 | elec | G | g |
AVID 11 | elec | G | g |
AVID 12 | elec | G | g |
AVID Tutor | elec | | | r
Freshman Leadership | elec | | |
Student Leadership | elec | | | r
Student Assistant | elec | | | r
Intro to Health Careers | art | G | g |
Sports Medicine | elec | G | g |
Sports Medicine 2 | elec | G | g |
Intro to Criminal Justice | elec | G | g |
Economics of Business Ownership | elec | G | g |
Integrated Marketing Communications | elec | G | g |
Sports and Entertainment Marketing | elec | G | g |
Nursing Careers | elec | G | g | d
Medical Occupations | art | G | g | d
Emergency Medical Responder | elec | | | s
Criminal Justice Academy | elec | G | g | wud
Developmental Psychology of Children 1 | art | G | g | d
Developmental Psychology of Children 2 | art | G | g | d
Cybersecurity and ICT Essentials | elec | G | g |
Internet Engineering 1 | elec | G | g |
Internet Engineering 2 | elec | G | g |
Construction Technology 1 | elec | G | g | d
Construction Technology 2 | elec | | | dn
Automotive Technology | art | G | g | d
Auto Body Repair 1 | art | G | g | d
Auto Body Repair 2 | art | G | g | d
Another language, level 1 | lang | E | other1 |
Another language, level 2 | lang | E | other2 |
Another language, level 3 | lang | E | other3 |
Another language, level 4 | lang | E | other4 |
Other English class | eng | B | eng | r
Other physics class | phys | D | physics |
Other earth, environmental or combined science class | phys | D | inter |
Other world history class | world | A | world |
Other U.S. history class | us | A | us |
Other math class above Algebra 2 | math | C | adv | r
Other art, music or drama class | art | F | visual | r
Other music class | art | F | music | r
Other theater class | art | F | theater | r
Other dance class | art | F | dance | r
Other elective that is on UC's list as G | elec | G | g | r
Other class that is not on UC's list | elec | | | r
Not sure what kind of class | ask | | | r
# Special education
SAI English | eng | | | r
SAI Algebra 1A | math | | alg1a |
SAI Algebra 1B | math | | alg1b |
SAI Algebra or Algebra Skills | math | | alg1 | r
SAI Financial Applications | math | | fin | r
SAI Biology or Life Science | life | | | r
SAI Earth Science | phys | | | r
SAI Physics or Physical Science | phys | | | r
SAI World History | world | | |
SAI U.S. History | us | | |
SAI Civics | civ | | | s
SAI Economics | econ | | | s
SAI Ethnic Studies | elec | | | s
SAI Tutorial | elec | | | r
SAI Life Skills or Transition Skills | elec | | | r
`;

const COURSES = Object.create(null);
{
  let group = '';
  for (const line of COURSE_TEXT.trim().split('\n')) {
    if (line.startsWith('#')) { group = line.slice(2); continue; }
    const [name, grad, area, subj, flags = ''] = line.split('|').map(x => x.trim());
    COURSES[name] = {
      name, group, grad, area, subj,
      weighted: flags.includes('w'), ucHonors: flags.includes('u'), semester: flags.includes('s'),
      repeatable: flags.includes('r'), sport: flags.includes('b'), pending: flags.includes('p'), notListed: flags.includes('n'), twoPeriods: flags.includes('d'),
    };
  }
}
if (typeof module !== 'undefined') module.exports = { COURSES };
