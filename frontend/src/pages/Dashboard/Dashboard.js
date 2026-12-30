import { Link } from 'react-router-dom';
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
      icon: 'orders',
      url: '/orders',
      color: 'var(--color-tile-orders)',
    },
    {
      title: 'Profile',
      icon: 'user',
      url: '/profile',
      color: 'var(--color-tile-profile)',
    },
    {
      title: user.isAdmin ? 'All Food' : 'My Food',
      icon: 'food',
      url: '/admin/foods',
      color: 'var(--color-tile-food)',
    },
    {
      title: 'Food Requests',
      icon: 'requests',
      url: '/requests',
      color: 'var(--color-tile-requests)',
    },
    ...(user.isAdmin
      ? [
          {
            title: 'Users',
            icon: 'users',
            url: '/admin/users',
            color: 'var(--color-tile-users)',
          },
        ]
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
            <Icon name={item.icon} size="xl" />
            <h2>{item.title}</h2>
          </Link>
        ))}
      </div>
    </div>
  );
}
