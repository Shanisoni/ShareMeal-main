import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Badge from '../../components/Badge/Badge';
import Loading from '../../components/Loading/Loading';
import NotFound from '../../components/NotFound/NotFound';
import Pagination, { usePage } from '../../components/Pagination/Pagination';
import Search from '../../components/Search/Search';
import Title from '../../components/Title/Title';
import { useAuth } from '../../hooks/useAuth';
import { useLoad } from '../../hooks/useLoad';
import { getAll, toggleBlock } from '../../services/userService';
import page from '../../styles/page.module.css';
import { errorMessage } from '../../utils/errorMessage';
import classes from './usersPage.module.css';

export default function UsersPage() {
  const { searchTerm } = useParams();
  const pageNumber = usePage();
  const auth = useAuth();
  const { data, error, retry, setData } = useLoad(
    useCallback(() => getAll(searchTerm, pageNumber), [searchTerm, pageNumber]),
    { keepOld: true }
  );

  const handleToggleBlock = async userId => {
    try {
      const isBlocked = await toggleBlock(userId);
      setData(old => ({
        ...old,
        items: old.items.map(user =>
          user.id === userId ? { ...user, isBlocked } : user
        ),
      }));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <div className={`${page.page} ${page.medium}`}>
      <Title title="Users" back={{ to: '/dashboard', name: 'Dashboard' }}>
        <Search
          searchRoute="/admin/users/"
          defaultRoute="/admin/users"
          placeholder="Search name or email"
        />
      </Title>
      {!data ? (
        <Loading error={error} onRetry={retry} />
      ) : data.items.length === 0 ? (
        <NotFound
          message="No users found"
          linkRoute="/admin/users"
          linkText="Show all"
        />
      ) : (
        <ul className={classes.list}>
          {data.items.map(user => (
            <li key={user.id}>
              <div className={classes.person}>
                <strong>
                  {user.name}
                  {user.isAdmin && <Badge tone="info">Admin</Badge>}
                  {user.isBlocked && <Badge tone="danger">Blocked</Badge>}
                </strong>
                <span>{user.email}</span>
                <span>{user.address}</span>
              </div>
              <Link
                to={`/admin/editUser/${user.id}`}
                className={classes.action}
              >
                Edit
              </Link>
              {auth.user.id !== user.id && (
                <button
                  className={classes.action}
                  onClick={() => handleToggleBlock(user.id)}
                >
                  {user.isBlocked ? 'Unblock' : 'Block'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {data && <Pagination {...data} />}
    </div>
  );
}
