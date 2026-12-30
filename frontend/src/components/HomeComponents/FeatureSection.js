import Icon from '../Icon/Icon';
import classes from './home.module.css';

const FEATURES = [
  {
    image: '/images/upload.jpg',
    icon: 'donate',
    title: 'List Your Food',
    text: 'Upload details about the food you have available, including type, quantity, and pickup location. It’s simple and quick!',
  },
  {
    image: '/images/meal.jpg',
    icon: 'search',
    title: 'Find Available Meals',
    text: 'Browse through the food listings to find what you need. Check out the details to easily select and request the meals.',
  },
  {
    image: '/images/connect.jpg',
    icon: 'donor',
    title: 'Connect and Arrange Pickup',
    text: 'Connect to the donors and arrange your pickup to collect food from them.',
  },
  {
    image: '/images/join.jpg',
    icon: 'users',
    title: 'Join as an Organization',
    text: 'Register your organization to collect surplus food and distribute it to those in need. Make a greater impact on your community.',
  },
];

export default function FeatureSection() {
  return (
    <section className={classes.section}>
      <h2 className={classes.heading}>Get Started Now!</h2>
      <p className={classes.intro}>
        Quickly share or find food by listing your left out food, exploring
        available meals, and connecting with others. Join us to help reduce food
        waste and support your community!
      </p>
      <ul className={classes.features}>
        {FEATURES.map(feature => (
          <li key={feature.title} className={classes.card}>
            <img src={feature.image} alt="" loading="lazy" />
            <h3>
              <Icon name={feature.icon} size="lg" />
              {feature.title}
            </h3>
            <p>{feature.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
