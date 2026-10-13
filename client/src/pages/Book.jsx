import { useEffect, useReducer, useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import Navbar from '../components/layout/Navbar.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import FadeIn from '../components/ui/FadeIn.jsx';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import DateStrip from '../components/booking/DateStrip.jsx';
import SlotGrid from '../components/booking/SlotGrid.jsx';
import DurationPicker from '../components/booking/DurationPicker.jsx';
import SummaryBar from '../components/booking/SummaryBar.jsx';
import DetailsForm from '../components/booking/DetailsForm.jsx';
import { useConfig } from '../hooks/useConfig.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useAvailability } from '../hooks/useAvailability.js';
import { useCreateBooking } from '../hooks/useBooking.js';
import { bookableRows, maxConsecutiveFree } from '../lib/availability.js';
import { saveRecentBooking } from '../lib/recentBooking.js';
import { formatDateKey, formatHourRange, manilaDateKey, upcomingDateKeys } from '../lib/time.js';
import { peso } from '../lib/money.js';

const TAKEN_NOTICE = 'Sorry, that slot was just taken. Please pick another time.';
const noSelection = { tableNo: null, startHour: null, hours: 1, showDetails: false };

// The whole flow lives in this one piece of state: date -> table and start -> hours -> details.
function reducer(state, action) {
  switch (action.type) {
    case 'date':
      return { ...state, ...noSelection, date: action.date, notice: null };
    case 'pick':
      return { ...state, tableNo: action.tableNo, startHour: action.startHour, hours: action.hours, notice: null };
    case 'hours':
      return { ...state, hours: action.hours };
    case 'continue':
      return { ...state, showDetails: true };
    case 'clear':
      return { ...state, ...noSelection, notice: action.notice ?? null };
    default:
      return state;
  }
}

function StepLabel({ number, children }) {
  return (
    <h2 className="label mb-4 text-muted">
      <span className="text-accent">{number}</span> · {children}
    </h2>
  );
}

export default function Book() {
  usePageTitle('Book a table');
  const navigate = useNavigate();
  const { data: config, isError: configFailed } = useConfig();
  const [state, dispatch] = useReducer(reducer, null, () => ({ ...noSelection, date: manilaDateKey(), notice: null }));
  const availability = useAvailability(state.date);
  const create = useCreateBooking();
  const detailsRef = useRef(null);

  const slots = availability.data?.slots ?? [];
  const rows = bookableRows(slots);
  const hasSelection = state.tableNo !== null;
  const maxHours = config?.maxHoursPerBooking ?? 1;
  const maxFree = hasSelection ? maxConsecutiveFree(slots, state.tableNo, state.startHour, maxHours) : 0;

  // The grid refreshes every 20 seconds. If someone else took the chosen hours meanwhile, say so and reset.
  const selectionLost =
    hasSelection && availability.isSuccess && maxFree < state.hours && !create.isPending && !create.isSuccess;
  useEffect(() => {
    if (selectionLost) dispatch({ type: 'clear', notice: TAKEN_NOTICE });
  }, [selectionLost]);

  useEffect(() => {
    if (state.showDetails) detailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [state.showDetails]);

  function handlePick(tableNo, hour) {
    // Tapping a later hour in the same column stretches the booking down to it; anything else starts over.
    const extendsSelection =
      state.tableNo === tableNo && hour > state.startHour && hour - state.startHour < maxFree;

    dispatch(
      extendsSelection
        ? { type: 'pick', tableNo, startHour: state.startHour, hours: hour - state.startHour + 1 }
        : { type: 'pick', tableNo, startHour: hour, hours: 1 },
    );
  }

  function handleSubmit({ name, mobile }) {
    const { date, tableNo, startHour, hours } = state;

    create.mutate(
      { date, tableNo, startHour, hours, name, mobile },
      {
        onSuccess: (booking) => {
          saveRecentBooking({ ref: booking.ref, mobile });
          navigate(`/booking/${booking.ref}`);
        },
        onError: (error) => {
          // The database refused the insert: another customer got there first.
          if (error.code === 'SLOT_TAKEN') dispatch({ type: 'clear', notice: TAKEN_NOTICE });
        },
      },
    );
  }

  const summaryTitle = hasSelection ? `Table ${state.tableNo} · ${formatDateKey(state.date)}` : '';
  const total = hasSelection && config ? state.hours * config.ratePerHour : 0;
  const amountDue = config ? Math.ceil((total * config.depositPercent) / 100) : 0;
  const summaryDetail = hasSelection
    ? `${formatHourRange(state.startHour, state.startHour + state.hours)} · ${peso(total)}`
    : '';

  return (
    <>
      <Navbar />
      <main id="main" className="container-page space-y-10 pb-40 pt-10">
        <FadeIn>
          <SectionHeading as="h1" label="Book a table" title="Pick a time" />
        </FadeIn>

        {configFailed && <Alert>We could not load the booking details. Please refresh the page.</Alert>}
        {state.notice && <Alert>{state.notice}</Alert>}

        <section>
          <StepLabel number="01">Date</StepLabel>
          {config ? (
            <DateStrip
              dates={upcomingDateKeys(config.maxAdvanceDays + 1)}
              closedDates={config.closedDates}
              value={state.date}
              onChange={(date) => dispatch({ type: 'date', date })}
            />
          ) : (
            <Skeleton className="h-20 w-full" />
          )}
        </section>

        <section>
          <StepLabel number="02">Table and start time</StepLabel>

          {availability.isPending && <Skeleton className="h-96 w-full" />}

          {availability.isError && (
            <Alert>
              {availability.error.message}{' '}
              <button type="button" onClick={() => availability.refetch()} className="underline underline-offset-4">
                Try again
              </button>
            </Alert>
          )}

          {availability.data?.closed && <Alert tone="info">We are closed on this date. Please pick another day.</Alert>}

          {availability.data && !availability.data.closed && rows.length === 0 && (
            <Alert tone="info">No more online slots for this day. Pick another day, or just walk in.</Alert>
          )}

          {rows.length > 0 && (
            <>
              <SlotGrid
                rows={rows}
                tableCount={availability.data.tableCount}
                selection={hasSelection ? state : null}
                onPick={handlePick}
              />
              <p className="mt-4 text-sm text-muted">
                {config && `${peso(config.ratePerHour)} per table, per hour. `}
                Tap a free slot to start. Times that are too soon to book online are not shown; for those, just walk in.
              </p>
            </>
          )}
        </section>

        {hasSelection && config && (
          <section>
            <StepLabel number="03">How long?</StepLabel>
            <DurationPicker
              maxHours={maxHours}
              maxFree={maxFree}
              value={state.hours}
              ratePerHour={config.ratePerHour}
              onChange={(hours) => dispatch({ type: 'hours', hours })}
            />
          </section>
        )}

        {hasSelection && config && state.showDetails && (
          <section ref={detailsRef} className="max-w-2xl scroll-mt-28">
            <StepLabel number="04">Your details</StepLabel>

            <Card className="mb-6 flex items-center justify-between gap-4">
              <p>
                <span className="block font-semibold">{summaryTitle}</span>
                <span className="block font-mono text-sm text-muted">{summaryDetail}</span>
              </p>
              <button
                type="button"
                onClick={() => dispatch({ type: 'clear' })}
                className="label min-h-11 text-accent hover:underline"
              >
                Change
              </button>
            </Card>

            <DetailsForm
              amountDue={amountDue}
              holdMinutes={config.holdMinutes}
              isPending={create.isPending || create.isSuccess}
              onSubmit={handleSubmit}
            >
              {create.isError && create.error.code !== 'SLOT_TAKEN' && (
                <Alert>
                  {create.error.message}
                  {create.error.code === 'HOLD_EXISTS' && (
                    <>
                      {' '}
                      <Link to="/booking" className="underline underline-offset-4">
                        View your booking
                      </Link>
                    </>
                  )}
                </Alert>
              )}
            </DetailsForm>
          </section>
        )}
      </main>

      {hasSelection && config && !state.showDetails && (
        <SummaryBar title={summaryTitle} detail={summaryDetail} onContinue={() => dispatch({ type: 'continue' })} />
      )}
    </>
  );
}
