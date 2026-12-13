import { AppShell, Container, Group, Title } from '@mantine/core'
import { Link, Outlet } from '@tanstack/react-router'
import { APP_NAME, NAV } from '@/shared/constants'
import { LayoutDashboardIcon, SettingsIcon } from '@/shared/icons'

const activeProps = { style: { fontWeight: 700 } }
const linkStyle = { display: 'inline-flex', alignItems: 'center', gap: 6 }

export function AppLayout() {
  return (
    <AppShell header={{ height: 60 }} padding="md">
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Title order={4}>{APP_NAME}</Title>
          <Group gap="md">
            <Link to="/" activeProps={activeProps} style={linkStyle}>
              <LayoutDashboardIcon size={16} />
              {NAV.dashboard}
            </Link>
            <Link to="/settings" activeProps={activeProps} style={linkStyle}>
              <SettingsIcon size={16} />
              {NAV.settings}
            </Link>
          </Group>
        </Group>
      </AppShell.Header>
      <AppShell.Main>
        <Container size="md">
          <Outlet />
        </Container>
      </AppShell.Main>
    </AppShell>
  )
}
