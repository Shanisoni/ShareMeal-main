import { Link } from 'react-router-dom';
import Title from '../../components/Title/Title';
import { useAuth } from '../../hooks/useAuth';
import page from '../../styles/page.module.css';
import classes from './dashboard.module.css';

export default function Dashboard() {
  const { user } = useAuth();
  const items = [
    { title: 'Orders', icon: 'orders', url: '/orders', color: '#c2255c' },
    { title: 'Profile', icon: 'profile', url: '/profile', color: '#1565c0' },
    {
      title: user.isAdmin ? 'All Food' : 'My Food',
      icon: 'foods',
      url: '/admin/foods',
      color: '#9c36b5',
    },
    {
      title: 'Food Requests',
      icon: 'users',
      url: '/requests',
      color: '#a14a00',
    },
    ...(user.isAdmin
      ? [{ title: 'Users', icon: 'users', url: '/admin/users', color: '#087f5b' }]
      : []),
  ];

  return (
    <div className={page.page}>
      <Title title="Dashboard" />
      <div className={classes.menu}>
        {items.map(item => (
          <Link
            key={item.url}
            to={item.url}
            style={{ backgroundColor: item.color }}
          >
            <img src={`/icons/${item.icon}.svg`} alt="" />
            <h2>{item.title}</h2>
          </Link>
        ))}
      </div>
    </div>
  );
}
