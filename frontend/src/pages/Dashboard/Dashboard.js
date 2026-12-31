import { Link } from 'react-router-dom';
import Button from '../../components/Button/Button';
import Icon from '../../components/Icon/Icon';
import Title from '../../components/Title/Title';
import { useAuth } from '../../hooks/useAuth';
import page from '../../styles/page.module.css';
import classes from './dashboard.module.css';

export default function Dashboard() {
  const { user } = useAuth();
  const items = [
    {
      title: 'Orders',
      text: "What you've ordered so far",
      icon: 'orders',
      url: '/orders',
    },
    {
      title: 'Profile',
      text: 'Change your name, address or password',
      icon: 'user',
      url: '/profile',
    },
    {
      title: user.isAdmin ? 'All food' : 'My food',
      text: user.isAdmin
        ? 'Everything donors have listed'
        : "The food you're sharing",
      icon: 'food',
      url: '/admin/foods',
    },
    {
      title: 'Food requests',
      text: 'See who ordered your food',
      icon: 'requests',
      url: '/requests',
    },
    ...(user.isAdmin
      ? [
          {
            title: 'Users',
            text: 'Everyone with an account',
            icon: 'users',
            url: '/admin/users',
          },
        ]
      : []),
  ];

  return (
    <div className={page.page}>
      <Title title="Dashboard">
        <Button to="/admin/addFood" text="Donate food" />
      </Title>
      <ul className={classes.menu}>
        {items.map(item => (
          <li key={item.url}>
            <Link to={item.url}>
              <Icon name={item.icon} size="lg" />
              <h2>{item.title}</h2>
              <p>{item.text}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
