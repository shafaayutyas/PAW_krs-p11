
import { useEffect, useState } from "react";
import { getMatkul, tambahMatkul } from "./api";

function App() {
    const [matkul, setMatkul] = useState([]);
    const [kode, setKode] = useState("");
    const [nama, setNama] = useState("");
    const [sks, setSks] = useState("3");

    const [errors, setErrors] = useState({});
    const [pesan, setPesan] = useState("");
    const [loading, setLoading] = useState(true);

    // Mengambil data mata kuliah dari FastAPI
    useEffect(() => {
        let aktif = true;

        getMatkul()
            .then((data) => {
                if (aktif) {
                    setMatkul(data);
                }
            })
            .catch(() => {
                if (aktif) {
                    setPesan("Gagal mengambil data mata kuliah.");
                }
            })
            .finally(() => {
                if (aktif) {
                    setLoading(false);
                }
            });

        return () => {
            aktif = false;
        };
    }, []);

    // Menambahkan mata kuliah
    async function handleSubmit(e) {
        e.preventDefault();

        setErrors({});
        setPesan("");

        try {
            const hasil = await tambahMatkul({
                kode: kode,
                nama: nama,
                sks: Number(sks),
            });

            setPesan("Mata kuliah berhasil ditambahkan!");

            setKode("");
            setNama("");
            setSks("3");

            setMatkul((prev) => [...prev, hasil]);

        } catch (error) {
            // Menangani error validasi dari FastAPI (422)
            if (error.detail && Array.isArray(error.detail)) {
                const fieldErrors = {};

                error.detail.forEach((item) => {
                    const field = item.loc[item.loc.length - 1];
                    fieldErrors[field] = item.msg;
                });

                setErrors(fieldErrors);

            } else if (error.detail) {
                // Menangani error lainnya, seperti kode duplikat (409)
                setPesan(
                    typeof error.detail === "string"
                        ? error.detail
                        : "Terjadi kesalahan pada server."
                );

            } else {
                setPesan("Terjadi kesalahan pada server.");
            }
        }
    }

    return (
        <div style={{
            padding: "30px",
            fontFamily: "Arial",
            maxWidth: "900px",
            margin: "auto"
        }}>
            <h1>Sistem KRS Mahasiswa</h1>

            <h2>Tambah Mata Kuliah</h2>

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: "15px" }}>
                    <label>Kode Mata Kuliah</label>
                    <br />
                    <input
                        type="text"
                        value={kode}
                        onChange={(e) => setKode(e.target.value)}
                        placeholder="Contoh: IF25-22020"
                        required
                    />

                    {errors.kode && (
                        <p style={{ color: "red" }}>
                            {errors.kode}
                        </p>
                    )}
                </div>

                <div style={{ marginBottom: "15px" }}>
                    <label>Nama Mata Kuliah</label>
                    <br />
                    <input
                        type="text"
                        value={nama}
                        onChange={(e) => setNama(e.target.value)}
                        placeholder="Nama mata kuliah"
                        required
                    />

                    {errors.nama && (
                        <p style={{ color: "red" }}>
                            {errors.nama}
                        </p>
                    )}
                </div>

                <div style={{ marginBottom: "15px" }}>
                    <label>Jumlah SKS</label>
                    <br />
                    <input
                        type="number"
                        min="1"
                        max="6"
                        value={sks}
                        onChange={(e) => setSks(e.target.value)}
                        required
                    />

                    {errors.sks && (
                        <p style={{ color: "red" }}>
                            {errors.sks}
                        </p>
                    )}
                </div>

                <button type="submit">
                    Tambah Mata Kuliah
                </button>
            </form>

            {pesan && (
                <p style={{ marginTop: "15px" }}>
                    {pesan}
                </p>
            )}

            <hr />

            <h2>Daftar Mata Kuliah</h2>

            {loading ? (
                <p>Memuat data...</p>
            ) : matkul.length === 0 ? (
                <p>Belum ada data mata kuliah.</p>
            ) : (
                <table
                    border="1"
                    cellPadding="10"
                    cellSpacing="0"
                    style={{
                        borderCollapse: "collapse",
                        width: "100%"
                    }}
                >
                    <thead>
                        <tr>
                            <th>Kode</th>
                            <th>Nama Mata Kuliah</th>
                            <th>SKS</th>
                        </tr>
                    </thead>

                    <tbody>
                        {matkul.map((m) => (
                            <tr key={m.kode}>
                                <td>{m.kode}</td>
                                <td>{m.nama}</td>
                                <td>{m.sks}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default App;
