import { useState, type ReactNode } from 'react';
import { Boat } from '../components/art/Boat';
import { Logo, LogoMark } from '../components/art/Logo';
import { Paper } from '../components/art/Paper';
import { Trunk } from '../components/art/Trunk';
import { Button } from '../components/Button';
import { TideLine } from '../components/TideLine';
import { Choices, Select, Stepper, Switch, TextField } from '../components/ui/fields';
import { CategoryBadge, Icon, ICON_NAMES } from '../components/ui/Icon';
import { Card, Notice, Skeleton } from '../components/ui/surfaces';
import { Waves } from '../components/Waves';
import type { Category } from '../lib/api';
import { timeLeft } from '../lib/format';

const CATEGORIES: Category[] = ['MARKSHEET', 'BILL', 'INSURANCE', 'RENT', 'OTHER'];
const HOUR = 60 * 60 * 1000;

/** Every shared part on one page. It exists only while developing: open /parts. */
export function PartsPage() {
  const [hours, setHours] = useState(24);
  const [category, setCategory] = useState('ALL');
  const [downloads, setDownloads] = useState(2);
  const [password, setPassword] = useState(true);
  const [now] = useState(() => Date.now());
  const link = (createdHoursAgo: number, hoursLeft: number, downloadsLeft: number) => ({
    createdAt: new Date(now - createdHoursAgo * HOUR).toISOString(),
    expiresAt: new Date(now + hoursLeft * HOUR).toISOString(),
    downloadsLeft,
    maxDownloads: 3,
  });

  return (
    <>
      <header className="relative bg-deep text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-8 px-5 pt-6 pb-24 sm:px-8">
          <div className="grid gap-8">
            <Logo />
            <h1 className="text-5xl font-light tracking-tight">Shared parts</h1>
          </div>
          <div className="flex flex-wrap items-end gap-6">
            <Trunk papers={['RENT', 'MARKSHEET', 'BILL', 'INSURANCE']} className="w-72" />
            <Boat className="w-36" />
          </div>
        </div>
        <Waves />
      </header>
      <main className="mx-auto grid max-w-6xl gap-14 px-5 py-12 sm:px-8">
        <Part title="The story">
          <div className="flex flex-wrap items-end gap-8">
            <LogoMark className="size-20 text-teal" />
            <Trunk className="w-44" />
            {CATEGORIES.map((name) => (
              <Paper key={name} category={name} className="w-24" />
            ))}
            {CATEGORIES.map((name) => (
              <div key={name} data-category={name}>
                <Boat folded="category" className="w-20" />
              </div>
            ))}
          </div>
        </Part>
        <Part title="Icons">
          <div className="flex flex-wrap items-center gap-4">
            {CATEGORIES.map((name) => (
              <CategoryBadge key={name} category={name} />
            ))}
            {ICON_NAMES.map((name) => (
              <span key={name} title={name} className="text-teal">
                <Icon name={name} className="size-7" />
              </span>
            ))}
          </div>
        </Part>
        <Part title="Buttons">
          <div className="flex flex-wrap gap-4">
            <Button icon="boat">Share</Button>
            <Button look="quiet" icon="download">
              Download
            </Button>
            <Button look="text">Edit</Button>
            <Button loading>Creating link</Button>
            <Button look="quiet" icon="check">
              Copied
            </Button>
            <Button look="quiet" disabled>
              Not available
            </Button>
          </div>
        </Part>
        <Part title="Tide line">
          <div className="grid gap-6 md:grid-cols-3">
            {[link(2, 70, 3), link(20, 28, 2), link(23, 0.6, 1)].map((props, index) => (
              <Card key={props.expiresAt}>
                <div className="mb-3 flex items-center gap-4">
                  <CategoryBadge category={CATEGORIES[index]} />
                  <div>
                    <h3 className="text-lg font-semibold">Rent agreement 2026</h3>
                    <p className="text-soft">{timeLeft(props.expiresAt)}</p>
                  </div>
                </div>
                <TideLine {...props} category={CATEGORIES[index]} />
              </Card>
            ))}
          </div>
        </Part>
        <Part title="Fields and choices">
          <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
            <TextField label="Name" defaultValue="Rent agreement 2026" />
            <Select label="Category">
              <option>Rent</option>
              <option>Bill</option>
            </Select>
            <TextField label="Password" hint="At least 6 characters" placeholder="Type a password" />
            <TextField label="Password" defaultValue="monsoon" error="That password is not right. You have 4 tries left." />
            <Choices
              legend="Close the link after"
              look="tiles"
              value={hours}
              onChange={setHours}
              options={[
                { value: 1, label: '1 hour' },
                { value: 24, label: '1 day' },
                { value: 168, label: '7 days' },
                { value: 720, label: '30 days' },
              ]}
            />
            <div className="grid gap-5">
              <Stepper label="Downloads" value={downloads} min={1} max={100} onChange={setDownloads} />
              <Switch label="Ask for a password" hint="Send it separately from the link" checked={password} onChange={setPassword} />
            </div>
          </div>
          <Choices
            legend="Category"
            hideLegend
            look="chips"
            value={category}
            onChange={setCategory}
            options={['ALL', ...CATEGORIES].map((name) => ({ value: name, label: name[0] + name.slice(1).toLowerCase() }))}
          />
        </Part>
        <Part title="Messages and loading">
          <Notice kind="error" title="The file could not be added" action={<Button look="quiet">Try again</Button>}>
            Check your connection, then try once more.
          </Notice>
          <Notice kind="success" title="Link copied">
            Paste it into a message.
          </Notice>
          <Card className="flex items-center gap-4">
            <Skeleton className="size-13 rounded-paper" />
            <div className="grid flex-1 gap-2.5">
              <Skeleton className="h-5 w-1/2 rounded-full" />
              <Skeleton className="h-4 w-1/4 rounded-full" />
            </div>
          </Card>
        </Part>
      </main>
    </>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-6">
      <h2 className="text-[26px] font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}
