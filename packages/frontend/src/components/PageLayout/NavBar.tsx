import { Link, useLocation, useNavigate } from '@tanstack/react-router';

import { useAuthState } from '~/hooks/useAuthState';
import { Button, Text, Icon } from '~/primitives';
import { cn } from '~/utils';

interface NavBarProps {
  isFullWidth: boolean;
}

export const NavBar = ({ isFullWidth }: NavBarProps) => {
  const { user, isLoaded, logOut } = useAuthState();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isOnLoginPage = pathname === '/auth/login';

  const handleLogout = async () => {
    await logOut();
    navigate({ to: '/auth/login', search: { redirect: undefined } });
  };

  return (
    <nav className={'sticky top-0 z-10 bg-gray-50/95 px-6 py-2 shadow-sm'}>
      <div
        className={cn('flex items-center justify-between gap-6', {
          'container mx-auto': !isFullWidth,
        })}
      >
        <div className="flex items-center gap-6">
          <Link to="/">
            <Icon name="spretta" className="size-8" />
          </Link>
          {user && (
            <>
              <Link
                to="/"
                className={cn({
                  'font-bold': pathname === '/' || pathname === '/home',
                })}
              >
                <Text className="ubuntu-font text-[1.0625rem]">Home</Text>
              </Link>
              <Link
                to="/runs"
                activeProps={{
                  className: 'font-bold',
                }}
                activeOptions={{ exact: true }}
              >
                <Text className="ubuntu-font text-[1.0625rem]">Runs</Text>
              </Link>
            </>
          )}
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Text className="hidden text-sm text-gray-600 sm:block">
                {user.email}
              </Text>
              <Button onClick={handleLogout}>Log out</Button>
            </>
          ) : isOnLoginPage ? (
            <Button
              linkTo="/auth/signup"
              isLoading={!isLoaded}
              className="min-w-24"
            >
              Sign up
            </Button>
          ) : (
            <Button
              linkTo="/auth/login"
              isLoading={!isLoaded}
              className="min-w-24"
            >
              Sign in
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
};
