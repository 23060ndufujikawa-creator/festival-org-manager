import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  Upload,
  MapPin,
  CheckSquare,
  Clock,
} from 'lucide-react';

// --- GAS: 読み込み ---
async function fetchFromSheet() {
  const url = import.meta.env.VITE_GAS_URL;
  const res = await fetch(url);
  const data = await res.json();

  const headers = data[0];
  const rows = data.slice(1);

  return rows.map((row: any) => {
    const obj: any = {};
    headers.forEach((h: string, i: number) => (obj[h] = row[i] ?? ''));

    return {
      id: Date.now() + Math.random(),
      name: obj['団体名'] || '',
      adjacentOrgs: obj['隣接団体'] || '',
      category: obj['出店区分'] || 'food',
      location: obj['出店場所'] || 'tent',
      location_detail: obj['場所詳細'] || '',
      content: obj['出店内容'] || '',
      equipment: {
        deskchairlent: obj['貸出・借出'] || 'nothing',
        lentgroup: obj['貸出団体'] || '',
        lentroom: obj['貸出教室'] || '',
        usedesk: Number(obj['使用机'] || 0),
        usechair: Number(obj['使用椅子'] || 0),
        lentdesk: Number(obj['貸出机'] || 0),
        lentchair: Number(obj['貸出椅子'] || 0),
        alcohol: obj['アルコール'] || '',
        extinguisher: obj['消火器'] || '',
        concreatepanel: Number(obj['コンパネ'] || 0),
        rentalgas: obj['ガス'] || '',
        cookware: obj['調理器具'] || '',
        bobsticker: obj['BOB'] || 'nothing',
        signboard: obj['立て看板'] === 'あり',
      },
      Reception_need: obj['受付'] === '不要',
      Check_need: obj['団チェ'] === '不要',
      morningReception: obj['朝の受付'] === '済',
      morningReceptionTime: obj['朝の受付時間'] || '',
      eveningReception: obj['帰りの受付'] === '済',
      eveningReceptionTime: obj['帰りの受付時間'] || '',
      groupCheck: obj['団チェ'] === '済',
      groupChecknTime: obj['団チェ完了時間'] || '',
      equipmentReturned: obj['備品返却'] === '済',
    };
  });
}

// --- GAS: 書き込み ---
async function saveToSheet(orgs: any[]) {
  const url = import.meta.env.VITE_GAS_URL;

  const headers = [
    '団体名',
    '隣接団体',
    '出店区分',
    '出店場所',
    '場所詳細',
    '出店内容',
    '貸出・借出',
    '貸出団体',
    '貸出教室',
    '使用机',
    '使用椅子',
    '貸出机',
    '貸出椅子',
    'アルコール',
    '消火器',
    'コンパネ',
    'ガス',
    '調理器具',
    'BOB',
    '立て看板',
    '受付',
    '団チェ',
    '朝の受付',
    '朝の受付時間',
    '帰りの受付',
    '帰りの受付時間',
    '団チェ',
    '団チェ完了時間',
    '備品返却',
  ];

  const rows = orgs.map((org) => [
    org.name,
    org.adjacentOrgs,
    org.category,
    org.location,
    org.location_detail,
    org.content,
    org.equipment.deskchairlent,
    org.equipment.lentgroup,
    org.equipment.lentroom,
    org.equipment.usedesk,
    org.equipment.usechair,
    org.equipment.lentdesk,
    org.equipment.lentchair,
    org.equipment.alcohol,
    org.equipment.extinguisher,
    org.equipment.concreatepanel,
    org.equipment.rentalgas,
    org.equipment.cookware,
    org.equipment.bobsticker,
    org.equipment.signboard ? 'あり' : '',
    org.Reception_need ? '不要' : '',
    org.Check_need ? '不要' : '',
    org.morningReception ? '済' : '',
    org.morningReceptionTime,
    org.eveningReception ? '済' : '',
    org.eveningReceptionTime,
    org.groupCheck ? '済' : '',
    org.groupCheckTime,
    org.equipmentReturned ? '済' : '',
  ]);

  await fetch(url, {
    method: 'POST',
    body: JSON.stringify({ rows: [headers, ...rows] }),
    headers: { 'Content-Type': 'application/json' },
  });
}

const FestivalOrgManager: React.FC = () => {
  const getEmptyForm = () => ({
    name: '',
    adjacentOrgs: '',
    category: 'food',
    location: 'tent',
    location_detail: '',
    content: '',
    equipment: {
      deskchairlent: 'nothiing',
      lentgroup: '',
      lentroom: '',
      usedesk: 0,
      usechair: 0,
      lentdesk: 0,
      lentchair: 0,
      alcohol: '',
      extinguisher: '',
      concreatepanel: 0,
      rentalgas: '',
      cookware: '',
      bobsticker: 'nothing',
      signboard: false,
    },
    Reception_need: false,
    Check_need: false,
    morningReception: false,
    morningReceptionTime: '',
    eveningReception: false,
    eveningReceptionTime: '',
    groupCheck: false,
    groupCheckTime: '',
    equipmentReturned: false,
  });

  const [view, setView] = useState<'list' | 'map' | 'checkin'>('list');
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLocation, setFilterLocation] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortKey, setSortKey] = useState<
    'location' | 'category' | 'name_asc' | 'name_desc'
  >('location');
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState(getEmptyForm());

  useEffect(() => {
    loadFromGAS();
  }, []);

  const loadFromGAS = async () => {
    const data = await fetchFromSheet();
    setOrganizations(data);
  };

  const saveToGAS = async (data: any[]) => {
    await saveToSheet(data);
  };

  const categories: Record<string, string> = {
    food: '模擬店',
    exhibition: '展示',
    other: 'その他',
  };

  const locations: Record<string, string> = {
    tent: 'テント',
    indoor: '教室',
    other: 'その他',
  };

  const equipments: Record<string, string> = {
    nothing: '貸出・借出なし',
    lent: '貸す',
    borrow: '借りる',
  };

  const bobstickers: Record<string, string> = {
    sticker: 'シール',
    ticket: '投票券',
    nothing: 'なし',
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      alert('団体名を入力してください');
      return;
    }

    if (editingId !== null) {
      const updated = organizations.map((org) =>
        org.id === editingId ? { ...formData, id: editingId } : org
      );
      setOrganizations(updated);
      await saveToGAS(updated);
      setEditingId(null);
    } else {
      const newOrg = { ...formData, id: Date.now() };
      const updated = [...organizations, newOrg];
      setOrganizations(updated);
      await saveToGAS(updated);
      setIsAdding(false);
    }

    resetForm();
  };

  const handleEdit = (org: any) => {
    setFormData(org);
    setEditingId(org.id);
    setIsAdding(true);
    setView('list');
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('この団体を削除しますか？')) {
      const updated = organizations.filter((org) => org.id !== id);
      setOrganizations(updated);
      await saveToGAS(updated);
    }
  };

  const resetForm = () => setFormData(getEmptyForm());
  const handleCancel = () => {
    setIsAdding(false);
    setEditingId(null);
    resetForm();
  };

  const handlemorningReception = async (id: any) => {
    const updated = organizations.map((org) =>
      org.id === id
        ? {
            ...org,
            morningReception: !org.morningReception,
            morningReceptionTime: !org.morningReception
              ? new Date().toLocaleTimeString('ja-JP')
              : '',
          }
        : org
    );
    setOrganizations(updated);
    await saveToGAS(updated);
  };

  const handleeveningReception = async (id: any) => {
    const updated = organizations.map((org) =>
      org.id === id
        ? {
            ...org,
            eveningReception: !org.eveningReception,
            eveningReceptionTime: !org.eveningReception
              ? new Date().toLocaleTimeString('ja-JP')
              : '',
          }
        : org
    );
    setOrganizations(updated);
    await saveToGAS(updated);
  };

  const handleEquipmentReturn = async (id: any) => {
    const updated = organizations.map((org) =>
      org.id === id
        ? { ...org, equipmentReturned: !org.equipmentReturned }
        : org
    );
    setOrganizations(updated);
    await saveToGAS(updated);
  };

  const filteredOrgs = organizations.filter((org) => {
    const matchesSearch =
      org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      org.content.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesLocation =
      filterLocation === 'all' || org.location === filterLocation;

    const matchesCategory =
      filterCategory === 'all' || org.category === filterCategory;

    return matchesSearch && matchesLocation && matchesCategory;
  });

  const sortedOrgs = [...filteredOrgs].sort((a, b) => {
    switch (sortKey) {
      case 'location':
        return b.location.localeCompare(a.location);
      case 'category':
        return b.category.localeCompare(a.category);
      case 'name_asc':
        return a.name.localeCompare(b.name);
      case 'name_desc':
        return b.name.localeCompare(a.name);
      default:
        return 0;
    }
  });

  // --- プレースホルダー関数 ---

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* タブ */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-purple-900 mb-2">
            🎪 渉内局 クラブ団体運営システム
          </h1>
          <div className="flex flex-wrap gap-2 mt-4">
            <button
              onClick={() => setView('list')}
              className={`px-4 py-2 rounded-lg transition ${
                view === 'list' ? 'bg-purple-600 text-white' : 'bg-gray-200'
              }`}
            >
              団体一覧
            </button>
            <button
              onClick={() => setView('checkin')}
              className={`px-4 py-2 rounded-lg transition flex items-center gap-2 ${
                view === 'checkin' ? 'bg-purple-600 text-white' : 'bg-gray-200'
              }`}
            >
              <CheckSquare size={18} />
              受付チェック
            </button>
            <button
              onClick={() => setView('map')}
              className={`px-4 py-2 rounded-lg transition flex items-center gap-2 ${
                view === 'map' ? 'bg-purple-600 text-white' : 'bg-gray-200'
              }`}
            >
              <MapPin size={18} />
              マップ表示
            </button>
          </div>
        </div>

        {/* フィルター類 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* 検索バー */}
            <div className="flex-1 relative w-full md:w-auto">
              <Search
                className="absolute left-3 top-3 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="団体名、出店内容で検索..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            {/* 場所フィルター */}
            <select
              value={filterLocation}
              onChange={(e) => setFilterLocation(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">全場所</option>
              {Object.entries(locations).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>

            {/* カテゴリフィルター */}
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">全区分</option>
              {Object.entries(categories).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>

            {/* 並べ替え */}
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as any)}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="location">場所順</option>
              <option value="category">区分順</option>
              <option value="name_asc">名前昇順</option>
              <option value="name_desc">名前降順</option>
            </select>

            {/* テンプレート */}
            <div className="flex gap-2">
              <label className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2 transition cursor-pointer">
                <a
                  href="https://docs.google.com/spreadsheets/d/1QjT4yvt2l9M1_Lwz_Kc4I7QbS-vv6ooeeG0ylnLvGwE/edit?gid=0#gid=0"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2 transition"
                >
                  <Upload size={18} />
                  参照先から追加
                </a>
              </label>
              <button
                onClick={() => setIsAdding(true)}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center gap-2 transition"
              >
                <Plus size={18} />
                個別登録
              </button>
            </div>
          </div>
        </div>

        {/* ======================= */}
        {/* 新規追加フォーム */}
        {/* ======================= */}
        {isAdding && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              {editingId ? '団体情報編集' : '新規団体登録'}
            </h2>

            <div className="flex item-center gap-6 mb-7">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.Reception_need}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      Reception_need: e.target.checked,
                    })
                  }
                  className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                />
                <span className="text-base text-gray-700">受付不要</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.Check_need}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      Check_need: e.target.checked,
                    })
                  }
                  className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                />
                <span className="text-base text-gray-700">団チェ不要</span>
              </label>
            </div>

            <div className="space-y-4">
              {/* 団体名 行 */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    団体名 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                {formData.location === 'tent' && (
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      隣接団体
                    </label>
                    <input
                      type="text"
                      value={formData.adjacentOrgs}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          adjacentOrgs: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium mb-1">
                    出店区分
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    {Object.entries(categories).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    出店場所
                  </label>
                  <select
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    {Object.entries(locations).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    場所詳細
                  </label>
                  <input
                    type="text"
                    value={formData.location_detail}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        location_detail: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* 出店内容 */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  出店内容
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  rows={2}
                />
              </div>

              {/* 机・椅子 */}
              <div className="border-t pt-4">
                <h3 className="font-bold text-gray-700 mb-3">机・椅子</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      使用机
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.equipment.usedesk}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          equipment: {
                            ...formData.equipment,
                            usedesk: parseInt(e.target.value) || 0,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      使用椅子
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.equipment.usechair}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          equipment: {
                            ...formData.equipment,
                            usechair: parseInt(e.target.value) || 0,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      貸出・借出
                    </label>
                    <select
                      value={formData.equipment.deskchairlent}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          equipment: {
                            ...formData.equipment,
                            deskchairlent: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                    >
                      {Object.entries(equipments).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {formData.equipment.deskchairlent === 'lent' && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        貸出団体
                      </label>
                      <textarea
                        value={formData.equipment.lentgroup}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            equipment: {
                              ...formData.equipment,
                              lentgroup: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  )}

                  {formData.equipment.deskchairlent === 'borrow' && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        貸出教室
                      </label>
                      <textarea
                        value={formData.equipment.lentroom}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            equipment: {
                              ...formData.equipment,
                              lentroom: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                        rows={2}
                      />
                    </div>
                  )}

                  {formData.equipment.deskchairlent === 'lent' && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        貸出机
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.equipment.lentdesk}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            equipment: {
                              ...formData.equipment,
                              lentdesk: parseInt(e.target.value) || 0,
                            },
                          })
                        }
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  )}

                  {formData.equipment.deskchairlent === 'lent' && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        貸出椅子
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.equipment.lentchair}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            equipment: {
                              ...formData.equipment,
                              lentchair: parseInt(e.target.value) || 0,
                            },
                          })
                        }
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* 受付貸出備品 */}
              <div className="border-t pt-4">
                <h3 className="font-bold text-gray-700 mb-3">受付貸出備品</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      BOB
                    </label>
                    <select
                      value={formData.equipment.bobsticker}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          equipment: {
                            ...formData.equipment,
                            bobsticker: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                    >
                      {Object.entries(bobstickers).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {formData.category === 'food' && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        コンパネ
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.equipment.concreatepanel}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            equipment: {
                              ...formData.equipment,
                              concreatepanel: parseInt(e.target.value) || 0,
                            },
                          })
                        }
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  )}

                  {formData.category === 'food' && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        アルコール
                      </label>
                      <input
                        type="text"
                        value={formData.equipment.alcohol}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            equipment: {
                              ...formData.equipment,
                              alcohol: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  )}

                  {formData.category === 'food' && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        消火器
                      </label>
                      <input
                        type="text"
                        value={formData.equipment.extinguisher}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            equipment: {
                              ...formData.equipment,
                              extinguisher: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  )}

                  {formData.category === 'food' && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        ガス
                      </label>
                      <input
                        type="text"
                        value={formData.equipment.rentalgas}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            equipment: {
                              ...formData.equipment,
                              rentalgas: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  )}

                  {formData.category === 'food' && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        調理器具
                      </label>
                      <input
                        type="text"
                        value={formData.equipment.cookware}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            equipment: {
                              ...formData.equipment,
                              cookware: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* その他貸出備品 */}
              <div className="border-t pt-4">
                <h3 className="font-bold text-gray-700 mb-3">その他貸出備品</h3>
                <div className="grid md:grid-cols-3 gap-4 mt-3">
                  {(['signboard'] as const).map((key) => (
                    <label
                      key={key}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={formData.equipment[key]}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            equipment: {
                              ...formData.equipment,
                              [key]: e.target.checked,
                            },
                          })
                        }
                        className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                      />
                      <span className="text-sm text-gray-700">
                        {
                          {
                            signboard: '立て看板',
                          }[key]
                        }
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* ボタン */}
              <div className="flex gap-3 justify-end">
                <button
                  onClick={handleCancel}
                  className="px-6 py-2 border rounded-lg hover:bg-gray-50 flex items-center gap-2 transition"
                >
                  <X size={18} />
                  キャンセル
                </button>

                <button
                  onClick={handleSubmit}
                  className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 flex items-center gap-2 transition"
                >
                  <Save size={18} />
                  {editingId ? '更新' : '登録'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ======================= */}
        {/* 団体一覧ビュー */}
        {/* ======================= */}

        {/* 情報ビュー */}
        {view === 'list' && (
          <div className="space-y-4">
            {filteredOrgs.length === 0 ? (
              <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                <p className="text-gray-500 text-lg">
                  団体が登録されていません
                </p>
              </div>
            ) : (
              sortedOrgs.map((org) => (
                <div key={org.id} className="bg-white rounded-lg shadow-lg p-6">
                  <div className="flex justify-between items-start">
                    {/* 左側情報 */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-xl font-bold text-gray-800">
                          {org.name}
                        </h3>

                        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                          {categories[org.category]}
                        </span>

                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                          {locations[org.location]}
                        </span>

                        {org.Reception_need && (
                          <span className="px-3 py-1 bg-gray-300 text-black-100 rounded text-sm">
                            受付不要
                          </span>
                        )}

                        {org.Check_need && (
                          <span className="px-3 py-1 bg-gray-300 text-black-100 rounded text-sm">
                            団チェ不要
                          </span>
                        )}
                      </div>

                      {org.location === 'tent' && (
                        <div className="text-sm text-gray-600 mb-2">
                          <span className="font-medium">隣接:</span>{' '}
                          {org.adjacentOrgs}
                        </div>
                      )}

                      {org.location_detail && (
                        <div className="text-sm text-gray-600 mb-2">
                          <span className="font-medium">場所詳細:</span>{' '}
                          {org.location_detail}
                        </div>
                      )}

                      {org.content && (
                        <div className="text-gray-700 mb-3">
                          <span className="font-medium">内容:</span>{' '}
                          {org.content}
                        </div>
                      )}

                      {/* 机・椅子 */}
                      <div className="bg-gray-50 rounded p-3 mb-2">
                        <div className="font-medium text-gray-700 mb-2">
                          机・椅子
                        </div>
                        <div className="grid md:grid-cols-2 gap-2 text-sm">
                          {org.equipment.deskchairlent === 'borrow' && (
                            <div>• 貸出教室： {org.equipment.lentroom}</div>
                          )}
                          {(org.equipment.usedesk > 0 ||
                            org.equipment.usechair > 0) && (
                            <div>
                              • 使用： 机{org.equipment.usedesk}台 / 椅子
                              {org.equipment.usechair}脚
                            </div>
                          )}
                          {org.equipment.deskchairlent === 'lent' && (
                            <div>• 貸出団体： {org.equipment.lentgroup}</div>
                          )}

                          {org.equipment.deskchairlent === 'lent' && (
                            <div>
                              • 貸出： 机{org.equipment.lentdesk}台 / 椅子
                              {org.equipment.lentchair}脚
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 受付貸出備品 */}
                      <div className="bg-gray-50 rounded p-3 mb-2">
                        <div className="font-medium text-gray-700 mb-2">
                          受付貸出備品
                        </div>
                        <div className="grid md:grid-cols-2 gap-2 text-sm">
                          <div>
                            • BOB： {bobstickers[org.equipment.bobsticker]}
                          </div>
                          {org.equipment.concreatepanel > 0 && (
                            <div>
                              • コンパネ： {org.equipment.concreatepanel}枚
                            </div>
                          )}
                          {org.category === 'food' && (
                            <div>• アルコール： {org.equipment.alcohol}番</div>
                          )}
                          {org.category === 'food' && (
                            <div>• 消火器： {org.equipment.extinguisher}番</div>
                          )}
                          {org.category === 'food' &&
                            org.location === 'indoor' && (
                              <div>• ブルーシート</div>
                            )}
                          {org.equipment.rentalgas && (
                            <div>• ガス： {org.equipment.rentalgas}</div>
                          )}
                          {org.equipment.cookware && (
                            <div>• 調理器具： {org.equipment.cookware}</div>
                          )}
                        </div>
                      </div>

                      {/* その他貸出備品 */}
                      <div className="bg-gray-50 rounded p-3 mb-2">
                        <div className="font-medium text-gray-700 mb-2">
                          その他貸出備品
                        </div>
                        <div className="grid md:grid-cols-2 gap-2 text-sm">
                          {org.equipment.signboard && (
                            <div>• 立て看板（B213）</div>
                          )}
                          {org.category === 'food' && (
                            <div>
                              • ポリタンク・バケツ・ハンドソープ（緑風館）
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* 編集 / 削除 */}
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleEdit(org)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      >
                        <Edit2 size={18} />
                      </button>

                      <button
                        onClick={() => handleDelete(org.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ======================= */}
        {/* マップビュー */}
        {/* ======================= */}
        {view === 'map' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <MapPin className="text-purple-600" />
              キャンパスマップ
            </h2>

            <div className="overflow-auto">
              <img
                src="/campus-map.png" // public フォルダに置いた画像
                alt="キャンパスマップ"
                className="w-full h-auto rounded-lg shadow-md"
              />
            </div>
          </div>
        )}

        {/* ======================= */}
        {/* 受付チェックビュー */}
        {/* ======================= */}
        {view === 'checkin' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Clock className="text-purple-600" />
              受付チェック
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                      団体名
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                      場所
                    </th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">
                      朝の受付
                    </th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">
                      帰りの受付
                    </th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">
                      団チェ
                    </th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">
                      備品返却
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200">
                  {filteredOrgs.map((org) => (
                    <tr key={org.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-800">
                        {org.name}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {org.location_detail}
                      </td>

                      {/* 朝の受付 */}
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handlemorningReception(org.id)}
                          disabled={org.Reception_need}
                          className={`px-4 py-2 rounded-lg text-sm transition ${
                            org.Reception_need
                              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                              : org.morningReception
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {org.Reception_need
                            ? '不要'
                            : org.morningReception
                            ? `✓ ${org.morningReceptionTime}`
                            : '未'}
                        </button>
                      </td>

                      {/* 帰りの受付 */}
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleeveningReception(org.id)}
                          disabled={org.Reception_need}
                          className={`px-4 py-2 rounded-lg text-sm transition ${
                            org.Reception_need
                              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                              : org.eveningReception
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {org.Reception_need
                            ? '不要'
                            : org.eveningReception
                            ? `✓ ${org.eveningReceptionTime}`
                            : '未'}
                        </button>
                      </td>

                      {/* 帰りの受付 */}
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleeveningReception(org.id)}
                          disabled={org.Check_need}
                          className={`px-4 py-2 rounded-lg text-sm transition ${
                            org.Check_need
                              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                              : org.groupCheck
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {org.Check_need
                            ? '不要'
                            : org.groupCheck
                            ? `✓ ${org.groupCheckTime}`
                            : '未'}
                        </button>
                      </td>

                      {/* 備品返却 */}
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleEquipmentReturn(org.id)}
                          className={`px-4 py-2 rounded-lg text-sm transition ${
                            org.equipmentReturned
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {org.equipmentReturned ? '✓ 返却済' : '未返却'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FestivalOrgManager;
