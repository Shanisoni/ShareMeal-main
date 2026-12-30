import classes from './home.module.css';

const TEAM = [
  { name: 'Abhishek Tripathi', role: 'Web Designer', image: 'abhi.jpg' },
  { name: 'Shani Soni', role: 'Web Developer', image: 'shani.jpg' },
  { name: 'Abhishek Mohile', role: 'Content Manager', image: 'mohile.jpg' },
];

export default function TeamSection() {
  return (
    <section className={classes.section}>
      <h2 className={classes.heading}>Meet Our Team</h2>
      <p className={classes.intro}>
        Our team drives ShareMeal to fight food waste and nourish communities!
        🚀
      </p>
      <ul className={classes.team}>
        {TEAM.map(member => (
          <li key={member.name} className={classes.member}>
            <img
              src={`/images/${member.image}`}
              alt=""
              width="64"
              height="64"
              loading="lazy"
            />
            <div>
              <h3>{member.name}</h3>
              <p>{member.role}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
