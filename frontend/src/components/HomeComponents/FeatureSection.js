import classes from './home.module.css';

const FEATURES = [
  {
    image: '/images/step-list.svg',
    title: 'List your food',
    text: 'Take a photo, then say how much there is and where it is.',
  },
  {
    image: '/images/step-find.svg',
    title: 'Find a meal',
    text: 'Look through the list, or search for your city.',
  },
  {
    image: '/images/step-pickup.svg',
    title: 'Arrange the pickup',
    text: "You get the donor's email. Write to them and fix a time.",
  },
  {
    image: '/images/step-group.svg',
    title: 'Join as a group',
    text: "Had a party or run a kitchen? Don't bin the leftovers.",
  },
];

export default function FeatureSection() {
  return (
    <section className={classes.section}>
      <h2 className={classes.heading}>How it works</h2>
      <ul className={classes.features}>
        {FEATURES.map(feature => (
          <li key={feature.title} className={classes.card}>
            <img src={feature.image} alt="" />
            <h3>{feature.title}</h3>
            <p>{feature.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
