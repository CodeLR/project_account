import { useState } from 'react'
import { api } from '../lib/api'

export default function AddClientPage() {
    const [formData, setFormData] = useState({
        name: '',
        country: '',
        website: '',
        industry: '',
        description: '',
    })
    const handleSubmit = async () => {
        try {
            await api.createCompany(formData)
            alert('Компания успешно добавлена!')
        } catch (error) {
            alert(error.message)
        }
    }
    return (
        <div className="mx-auto max-w-3xl">
            <div className="mb-6">
                <h2 className="text-2xl font-semibold">Добавить клиента</h2>
                <p className="mt-2 text-sm text-muted">
                    Добавьте информацию о новой компании в вашу базу клиентов.
                </p>
            </div>
            <div className="rounded-xl border border-line bg-panel p-5">
                <label className="mb-2 block text-sm font-medium" htmlFor="company-name">
                    Название компании *
                </label>

                <input
                    id="company-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Например, Steel Group"
                    className="w-full rounded-lg border border-line bg-bg px-4 py-3 text-sm text-ink outline-none focus:border-brand"
                />
            </div>
            <div className="mt-4 rounded-xl border border-line bg-panel p-5">
                <label className="mb-2 block text-sm font-medium" htmlFor="company-country">
                    Страна *
                </label>

                <input
                    id="company-country"
                    type="text"
                    placeholder="Например, Germany"
                    value={formData.country}
                    onChange={(e) =>
                        setFormData({ ...formData, country: e.target.value })
                    }
                    className="w-full rounded-lg border border-line bg-bg px-4 py-3 text-sm text-ink outline-none focus:border-brand"
                />
            </div>
            <div className="mt-4 rounded-xl border border-line bg-panel p-5">
                <label className="mb-2 block text-sm font-medium" htmlFor="company-website">
                    Сайт компании
                </label>

                <input
                    id="company-website"
                    type="url"
                    onChange={(e) =>
                        setFormData({ ...formData, website: e.target.value })
                    }
                    placeholder="https://example.com"
                    value={formData.website}
                    className="w-full rounded-lg border border-line bg-bg px-4 py-3 text-sm text-ink outline-none focus:border-brand"
                />
            </div>
            <div className="mt-4 rounded-xl border border-line bg-panel p-5">
                <label className="mb-2 block text-sm font-medium" htmlFor="company-industry">
                    Отрасль
                </label>

                <input
                    id="company-industry"
                    type="text"
                    value={formData.industry}
                    onChange={(e) =>
                        setFormData({ ...formData, industry: e.target.value })
                    }
                    placeholder="Например, Steel, Timber, Construction"
                    className="w-full rounded-lg border border-line bg-bg px-4 py-3 text-sm text-ink outline-none focus:border-brand"
                />
            </div>
            <div className="mt-4 rounded-xl border border-line bg-panel p-5">
                <label className="mb-2 block text-sm font-medium" htmlFor="company-description">
                    Описание компании
                </label>

                <textarea
                    id="company-description"
                    rows={4}
                    placeholder="Чем занимается компания, какие товары или услуги предлагает..."
                    value={formData.description}
                    onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full resize-y rounded-lg border border-line bg-bg px-4 py-3 text-sm text-ink outline-none focus:border-brand"
                />
            </div>
            <div className="mt-6 flex justify-end">
                <button
                    type="button"
                    onClick={handleSubmit}
                    className="rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-bg transition hover:bg-brand-dark"
                >
                    Сохранить компанию
                </button>
            </div>
        </div>
    )
}