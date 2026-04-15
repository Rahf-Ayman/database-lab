/**
 * Database lab — queries.js
 * ---------------------
 * Standalone script: connect to the same DB, run example aggregate SELECTs.
 * Run after you have submitted at least one CV via the web form:
 *   node queries.js
 *   npm run queries
 */

const { connectDb, getPool } = require('./db');

async function runQueries() {
  await connectDb();
  const pool = getPool();

  // —— QUERY 1: COUNT — how many courses per person (LEFT JOIN keeps people with 0 courses)
  console.log('\n── QUERY 1: Number of courses per person ──');

  const [courseCounts] = await pool.query(`
    SELECT p.fName, p.lName, COUNT(c.idcourse) AS courseCount
    FROM person p
    LEFT JOIN course c ON c.person_idperson = p.idperson
    GROUP BY p.idperson
    ORDER BY courseCount DESC
  `);

  courseCounts.forEach(row =>
    console.log(`  ${row.fName} ${row.lName} → ${row.courseCount} course(s)`)
  );

  // —— QUERY 2: only persons with more than 1 project
  console.log('\n── QUERY 2: Persons with more than 1 project ──');

  const [topPerson] = await pool.query(`
    SELECT p.fName, p.lName, COUNT(pr.idproject) AS projectCount
    FROM person p
    INNER JOIN project pr ON pr.person_idperson = p.idperson
    GROUP BY p.idperson
    HAVING projectCount > 1
    ORDER BY projectCount DESC
  `);

  if (topPerson.length > 0) {
    topPerson.forEach(t =>
      console.log(`  ${t.fName} ${t.lName} — ${t.projectCount} project(s)`)
    );
  } else {
    console.log('  No data yet.');
  }

  // —— QUERY 3: DISTINCT — list unique countries in person table
  console.log('\n── QUERY 3: Unique countries ──');

  const [distinctCountries] = await pool.query(`
    SELECT DISTINCT country
    FROM person
    ORDER BY country ASC
  `);

  distinctCountries.forEach(row =>
    console.log(`  ${row.country || 'N/A'}`)
  );

  // —— QUERY 4: DELETE — remove persons with no city set
  // console.log('\n── QUERY 4: Delete persons with no city ──');

  // const [deleteResult] = await pool.query(`
  //   DELETE FROM person
  //   WHERE city IS NULL OR city = ''
  // `);

  // console.log(`  Deleted ${deleteResult.affectedRows} person(s) with no city.`);

// —— QUERY 5: UPDATE — update email for person with id = 1
console.log('\n── QUERY 5: Update email for person with id = 1 ──');

const [updateResult] = await pool.query(`
  UPDATE person p SET p.email = 'test@updated.com' where p.idperson = 1 ;
`);
console.log(`  Updated ${updateResult.affectedRows} person(s) email(s).`);


// ======================================== TASK =============================================================
// 1- Show persons who are enrolled in more than 2 courses, display their full name and course count
console.log('\n── QUERY 1_task: Show persons with more than 2 courses ──');

const [courseCountsTask] = await pool.query(`
  select CONCAT(p.fName, ' ', p.lName) AS FullName ,count(idcourse) as courseCount
  from person p join course c
  on p.idperson = c.person_idperson
  group by p.idperson
  having count(idcourse) > 2
`);

courseCountsTask.forEach(row =>
  console.log(`  ${row.FullName} → ${row.courseCount} courses`)
);


// 2- list each distinct country and the number of persons in it, only show countries with more than 2 persons
console.log('\n── QUERY 2_task: Show countries with more than 2 persons ──');

const [countriesTask] = await pool.query(`
  select distinct p.country , count(p.idperson) as personCount
  from person p
  group by p.country
  having count(p.idperson) > 2
`);
if (countriesTask.length > 0) {
  countriesTask.forEach(row =>
    console.log(`  ${row.country} → ${row.personCount} persons`)
  );
} else {
  console.log('  No data yet.');
}

// 3- Update the email of all persons who have at least one project, set it to their firstName + lastName + '@company.com
console.log('\n── QUERY 3_task: Update email for persons with at least one project ──');

const [updateEmailResult] = await pool.query(`
  update person p
  set p.Email = CONCAT(p.fName, p.lName, '@company.com')
  where p.idperson = any (
      select pr.person_idperson
      from project pr
  );
`);
console.log(`  Updated ${updateEmailResult.affectedRows} person(s) email(s).`);

// 4- Delete all courses that belong to persons from a specific country
console.log('\n── QUERY 4_task: Delete courses for persons from a specific country ──');
const countryToDelete = 'Egypt';

const [deleteCoursesResult] = await pool.query(`
  delete c from course c
  where c.person_idperson in (
      select p.idperson
      from person p
      where p.country = ?
  );
`, [countryToDelete]);
console.log(`  Deleted ${deleteCoursesResult.affectedRows} course(s) for persons from ${countryToDelete}.`);

// 5- Show each country and the average number of languages spoken by persons from that country, only show countries where the average is more than 1
console.log('\n── QUERY 5_task: Show countries with average languages > 1 ──');

const [avgLanguagesResult] = await pool.query(`
  select country,
       avg(langCount) as avgLangPerPerson
from (
    select p.idperson,
           p.country,
           COUNT(l.idlanguage) as langCount
    from person p
    left join language l
        on p.idperson = l.person_idperson
    group by p.idperson, p.country
) t
group by country
having avg(langCount) > 1;
`);

if (avgLanguagesResult.length > 0) {
  avgLanguagesResult.forEach(row =>
    console.log(`  ${row.country} → Average languages: ${row.avgLangPerPerson}`)
  );
} else {
  console.log('  No data yet.');
}

  await pool.end();
}

runQueries().catch(err => console.error('Error:', err.message));