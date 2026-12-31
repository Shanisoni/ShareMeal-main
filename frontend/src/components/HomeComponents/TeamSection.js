import classes from './home.module.css';

const TEAM = [
  {
    name: 'Shani Soni',
    role: 'Full Stack Developer',
    image: 'shani-soni.jpg',
  },
  { name: 'Abhishek Tripathi', role: 'Web Designer', image: 'abhi.jpg' },
  { name: 'Abhishek Mohile', role: 'Content Manager', image: 'mohile.jpg' },
];

export default function TeamSection() {
  return (
    <section className={classes.section}>
      <h2 className={classes.heading}>Meet our team</h2>
      <ul className={classes.team}>
        {TEAM.map(member => (
          <li key={member.name} className={classes.member}>
            <img
              src={`/images/${member.image}`}
              alt=""
              width="64"
              height="64"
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
