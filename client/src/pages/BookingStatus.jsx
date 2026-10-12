import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import Navbar from '../components/layout/Navbar.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import Alert from '../components/ui/Alert.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import LookupForm from '../components/booking/LookupForm.jsx';
import BookingView from '../components/booking/BookingView.jsx';
import { useBooking } from '../hooks/useBooking.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { clearRecentBooking, loadRecentBooking, saveRecentBooking } from '../lib/recentBooking.js';

// The booking remembered on this phone, if it is the one the URL asks for (or the URL names none).
function initialCreds(refParam) {
  const recent = loadRecentBooking();
  if (!recent) return null;
  return !refParam || recent.ref === refParam.toUpperCase() ? recent : null;
}

export default function BookingStatus() {
  const { ref: refParam } = useParams();
  const navigate = useNavigate();
  usePageTitle('Your booking');

  // The code and mobile number used to load the booking. null means "show the lookup form".
  const [creds, setCreds] = useState(() => initialCreds(refParam));
  const { data: booking, isPending, isFetching, isError, error, refetch } = useBooking(creds);

  // Once the server accepts the code and number, remember them and put the code in the URL.
  useEffect(() => {
    if (!booking || !creds) return;
    saveRecentBooking({ ref: booking.ref, mobile: creds.mobile });
    if (refParam !== booking.ref) navigate(`/booking/${booking.ref}`, { replace: true });
  }, [booking, creds, refParam, navigate]);

  function lookUpAnother() {
    clearRecentBooking();
    setCreds(null);
    navigate('/booking', { replace: true });
  }

  function handleLookup(next) {
    // Submitting the same code and number again (after an error) would not re-run the query by itself.
    const unchanged = creds?.ref === next.ref && creds?.mobile === next.mobile;
    setCreds(next);
    if (unchanged) refetch();
  }

  const showForm = !creds || isError;

  return (
    <>
      <Navbar />
      <main id="main" className="container-page max-w-2xl space-y-8 pb-24 pt-10">
        {showForm && (
          <>
            <SectionHeading as="h1" label="Your booking" title="Check a booking" />
            <p className="text-lg text-muted">Enter the code we gave you and the mobile number you booked with.</p>
            <LookupForm defaultRef={creds?.ref ?? refParam ?? ''} isPending={isFetching} onSubmit={handleLookup}>
              {isError && <Alert>{error.message}</Alert>}
            </LookupForm>
          </>
        )}

        {!showForm && isPending && <Skeleton className="h-96 w-full" />}

        {!showForm && booking && (
          <>
            <BookingView booking={booking} creds={creds} onHoldExpired={refetch} />
            <button type="button" onClick={lookUpAnother} className="label min-h-11 text-muted hover:text-text">
              Look up a different booking
            </button>
          </>
        )}
      </main>
    </>
  );
}
