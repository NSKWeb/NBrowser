import { Layers, Zap, Clock, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function DashboardPage() {
  const stats = [
    { name: 'Active Profiles', value: '12', change: '+3', icon: Layers, color: 'primary' },
    { name: 'Automations', value: '8', change: '+2', icon: Zap, color: 'accent' },
    { name: 'Runs Today', value: '156', change: '+23%', icon: Clock, color: 'success' },
    { name: 'Success Rate', value: '98.5%', change: '+0.5%', icon: TrendingUp, color: 'warning' },
  ];

  const recentProfiles = [
    { id: '1', name: 'Development', browser: 'Chrome', status: 'active' },
    { id: '2', name: 'Marketing Bot', browser: 'Firefox', status: 'idle' },
    { id: '3', name: 'Scraper Alpha', browser: 'Chrome', status: 'running' },
  ];

  const recentAutomations = [
    { id: '1', name: 'Social Media Poster', runs: 45, status: 'active' },
    { id: '2', name: 'Price Monitor', runs: 120, status: 'paused' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-dark-400">Welcome back! Here&apos;s your overview.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard/profiles/new">
            <Button variant="secondary" size="sm">
              <Layers className="w-4 h-4" />
              New Profile
            </Button>
          </Link>
          <Link href="/dashboard/automations/new">
            <Button variant="primary" size="sm">
              <Zap className="w-4 h-4" />
              New Automation
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.name} hover>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-dark-400">{stat.name}</p>
                <p className="text-3xl font-bold mt-1">{stat.value}</p>
                <p className="text-sm text-emerald-400 mt-1">{stat.change}</p>
              </div>
              <div className={`p-3 rounded-lg bg-${stat.color}-500/20`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-400`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Profiles */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent Profiles</h2>
            <Link href="/dashboard/profiles" className="text-sm text-primary-400 hover:text-primary-300">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {recentProfiles.map((profile) => (
              <div
                key={profile.id}
                className="flex items-center justify-between p-3 rounded-lg bg-dark-800/50 hover:bg-dark-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-dark-700 flex items-center justify-center">
                    <Layers className="w-5 h-5 text-dark-400" />
                  </div>
                  <div>
                    <p className="font-medium">{profile.name}</p>
                    <p className="text-sm text-dark-400">{profile.browser}</p>
                  </div>
                </div>
                <Badge variant={profile.status === 'running' ? 'success' : profile.status === 'active' ? 'primary' : 'info'}>
                  {profile.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Automations */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent Automations</h2>
            <Link href="/dashboard/automations" className="text-sm text-primary-400 hover:text-primary-300">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {recentAutomations.map((automation) => (
              <div
                key={automation.id}
                className="flex items-center justify-between p-3 rounded-lg bg-dark-800/50 hover:bg-dark-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-dark-700 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-dark-400" />
                  </div>
                  <div>
                    <p className="font-medium">{automation.name}</p>
                    <p className="text-sm text-dark-400">{automation.runs} runs</p>
                  </div>
                </div>
                <Badge variant={automation.status === 'active' ? 'success' : 'warning'}>
                  {automation.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link href="/dashboard/profiles/new">
            <div className="p-4 rounded-lg bg-dark-800/50 hover:bg-dark-800 transition-colors text-center cursor-pointer">
              <Layers className="w-8 h-8 mx-auto mb-2 text-primary-400" />
              <p className="font-medium">Create Profile</p>
            </div>
          </Link>
          <Link href="/dashboard/automations/record">
            <div className="p-4 rounded-lg bg-dark-800/50 hover:bg-dark-800 transition-colors text-center cursor-pointer">
              <Zap className="w-8 h-8 mx-auto mb-2 text-accent-400" />
              <p className="font-medium">Record Action</p>
            </div>
          </Link>
          <Link href="/dashboard/import">
            <div className="p-4 rounded-lg bg-dark-800/50 hover:bg-dark-800 transition-colors text-center cursor-pointer">
              <svg className="w-8 h-8 mx-auto mb-2 text-dark-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <p className="font-medium">Import Data</p>
            </div>
          </Link>
          <Link href="/dashboard/settings">
            <div className="p-4 rounded-lg bg-dark-800/50 hover:bg-dark-800 transition-colors text-center cursor-pointer">
              <svg className="w-8 h-8 mx-auto mb-2 text-dark-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <p className="font-medium">Settings</p>
            </div>
          </Link>
        </div>
      </Card>
    </div>
  );
}
