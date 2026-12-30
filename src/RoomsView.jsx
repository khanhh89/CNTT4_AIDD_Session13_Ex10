import {useEffect, useState} from 'react';
import DateField from './DateField.jsx';
import {parseMinCapacity} from './roomFilter.js';

export default function RoomsView({onBookRoom}) {
  const [date, setDate] = useState('2027-03-15');
  const [attendeesInput, setAttendeesInput] = useState('');
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState('');

  const {valid, minCapacity, error: filterError} = parseMinCapacity(attendeesInput);

  useEffect(() => {
    if (!valid) {
      setError('');
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    let cancelled = false;
    setLoading(true);
    setError('');

    const params = new URLSearchParams({date});
    if (minCapacity !== null) {
      params.set('minCapacity', String(minCapacity));
    }

    fetch(`/api/rooms?${params.toString()}`, {signal: controller.signal})
      .then(async (response) => {
        const data = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(data?.error || 'Không tải được danh sách phòng');
        }
        return data;
      })
      .then((data) => {
        if (!cancelled) {
          setRooms(Array.isArray(data) ? data : []);
          setHasLoaded(true);
        }
      })
      .catch((err) => {
        if (!cancelled && err.name !== 'AbortError') {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [date, valid, minCapacity]);

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>

      <div className="filter-bar">
        <DateField
          value={date}
          onChange={setDate}
          prefix="Ngày: "
          className="date-pill"
          ariaLabel="Lọc theo ngày"
        />
        <label className="capacity-filter" htmlFor="room-capacity-filter">
          <span>Số người dự họp:</span>
          <input
            id="room-capacity-filter"
            type="text"
            inputMode="numeric"
            className={`capacity-input${filterError ? ' invalid' : ''}`}
            value={attendeesInput}
            onChange={(event) => setAttendeesInput(event.target.value)}
            placeholder="Tất cả"
            aria-invalid={Boolean(filterError)}
            aria-describedby={filterError ? 'room-capacity-error' : undefined}
          />
        </label>
      </div>

      {filterError && (
        <p id="room-capacity-error" className="feedback error" role="alert">
          {filterError}
        </p>
      )}
      {!filterError && error && (
        <p className="feedback error" role="alert">
          {error}
        </p>
      )}

      {filterError ? (
        <p className="muted-text">
          Vui lòng nhập số người hợp lệ hoặc để trống để xem tất cả phòng họp.
        </p>
      ) : error ? null : loading && !hasLoaded ? (
        <p className="muted-text">Đang tải danh sách phòng...</p>
      ) : rooms.length === 0 ? (
        <p className="muted-text">
          {minCapacity !== null
            ? `Không có phòng họp nào chứa được từ ${minCapacity} người.`
            : 'Chưa có phòng họp nào.'}
        </p>
      ) : (
        <div className="card-grid" aria-busy={loading}>
          {rooms.map((room) => {
            const slots = room.bookedSlots || [];
            return (
              <article key={room.id} className="card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                <div className="slot-list">
                  {slots.length === 0 ? (
                    <p className="slot-empty">Còn trống cả ngày</p>
                  ) : (
                    slots.map((slot, index) => (
                      <p key={`${slot.startTime}-${slot.endTime}-${index}`} className="slot-booked">
                        {slot.startTime}–{slot.endTime} đã đặt
                      </p>
                    ))
                  )}
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(String(room.id), date)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
