import { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import SortableTable from '../components/SortableTable';

export default function OwnerDashboard() {
  const [data, setData] = useState({ storeName: '', averageRating: 0, raters: [] });

  useEffect(() => {
    api.get('/owner/dashboard').then((res) => setData(res.data));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <h2 className="text-2xl font-bold text-slate-800">
          Store Owner Dashboard — <span className="text-indigo-600">{data.storeName}</span>
        </h2>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 shadow-sm">
          <p className="text-sm font-medium text-amber-800">Average Store Rating</p>
          <p className="text-4xl font-extrabold text-amber-600 mt-1">{data.averageRating} / 5 ★</p>
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">Users Who Submitted Ratings</h3>
          <SortableTable
            columns={[
              { key: 'name', label: 'User Name' },
              { key: 'email', label: 'Email' },
              {
                key: 'rating',
                label: 'Submitted Rating',
                render: (r) => <span className="font-semibold text-amber-600">{r.rating} ★</span>,
              },
            ]}
            data={data.raters}
          />
        </div>
      </div>
    </div>
  );
}
