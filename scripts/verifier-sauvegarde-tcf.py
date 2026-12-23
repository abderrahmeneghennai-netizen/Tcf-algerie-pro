#!/usr/bin/env python3
"""Vérification en lecture seule d'une sauvegarde SQLite TCF Pro.
N'altère jamais le fichier : ouverture SQLite en mode read-only.
Usage Windows:
  py scripts\\verifier-sauvegarde-tcf.py "C:\\Users\\DELL\\Documents\\sauvgarde tcf pro\\verification\\tcf_algerie_proSQLite.db"
"""
import sqlite3
import sys
from pathlib import Path
from urllib.parse import quote

def main():
    if len(sys.argv) != 2:
        print("Utilisation : py scripts\\verifier-sauvegarde-tcf.py \"CHEMIN_COMPLET_VERS_LE_FICHIER_DB\"")
        return 2
    db_path = Path(sys.argv[1]).expanduser()
    if not db_path.is_file():
        print("ERREUR : fichier introuvable :", db_path)
        return 2

    # mode=ro interdit toute écriture dans la sauvegarde.
    uri = "file:" + quote(str(db_path.resolve()).replace("\\\\", "/"), safe="/:") + "?mode=ro"
    try:
        con = sqlite3.connect(uri, uri=True)
        con.row_factory = sqlite3.Row
        integrity = con.execute("PRAGMA integrity_check").fetchone()[0]
        print("Fichier :", db_path)
        print("Intégrité SQLite :", integrity)
        tables = [r[0] for r in con.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
        )]
        print("Nombre de tables :", len(tables))
        print("\nTables et nombre de lignes :")
        for table in tables:
            safe = table.replace('"', '""')
            count = con.execute(f'SELECT COUNT(*) FROM "{safe}"').fetchone()[0]
            print(f" - {table}: {count}")
        print("\nVérification terminée en lecture seule.")
        con.close()
        return 0 if integrity == "ok" else 1
    except sqlite3.Error as exc:
        print("ERREUR SQLite :", exc)
        print("Vérifiez que le fichier .db et ses éventuels fichiers -wal/-shm sont dans le même dossier.")
        return 1

if __name__ == "__main__":
    raise SystemExit(main())
