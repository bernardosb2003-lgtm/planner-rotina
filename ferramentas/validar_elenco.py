#!/usr/bin/env python3
"""Confere o elenco.csv e as artes antes de publicar.

Uso (na pasta do repositório):  python ferramentas/validar_elenco.py
Sai com erro se algo impedir o planner de funcionar bem.
"""
import csv, re, sys
from collections import defaultdict
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
CSV = RAIZ / "elenco.csv"
N_CAPSULAS = 12
CAMINHO_OK = re.compile(r"^artes/[^?#:\\]+\.(png|webp|jpe?g|gif)$", re.I)

def main():
    erros, avisos = [], []
    if not CSV.exists():
        sys.exit("Não encontrei o elenco.csv na raiz do repositório.")
    with open(CSV, newline="", encoding="utf-8-sig") as f:
        linhas = list(csv.DictReader(f))
    if not linhas:
        sys.exit("O elenco.csv está vazio.")
    falta = {"numero", "nome", "linha", "etapa", "imagem"} - set(linhas[0].keys())
    if falta:
        sys.exit(f"Faltam colunas no elenco.csv: {', '.join(sorted(falta))}")

    numeros, por_linha = set(), defaultdict(list)
    for i, r in enumerate(linhas, start=2):
        try:
            n, etapa = int(r["numero"]), int(r["etapa"])
        except ValueError:
            erros.append(f"linha {i}: numero e etapa precisam ser números inteiros"); continue
        if n in numeros:
            erros.append(f"linha {i}: número {n} repetido")
        numeros.add(n)
        if etapa not in (0, 1, 2):
            erros.append(f"linha {i}: etapa deve ser 0, 1 ou 2")
        if not r["nome"].strip() or not r["linha"].strip():
            erros.append(f"linha {i}: nome e linha não podem ficar vazios")
        img = (r["imagem"] or "").strip()
        if img and not img.startswith("padrao:"):
            if not CAMINHO_OK.match(img) or ".." in img:
                erros.append(f"linha {i}: imagem “{img}” precisa estar dentro de artes/ e ser png, webp, jpg ou gif")
            elif not (RAIZ / img).exists():
                erros.append(f"linha {i}: o arquivo {img} não existe (confira maiúsculas e minúsculas)")
        elif not img:
            avisos.append(f"linha {i}: {r['nome']} está sem imagem (vai aparecer um “?”)")
        por_linha[r["linha"].strip()].append(etapa)

    tres = [l for l, e in por_linha.items() if sorted(e) == [0, 1, 2]]
    for l, e in por_linha.items():
        if sorted(e) != list(range(len(e))):
            erros.append(f"linha evolutiva “{l}”: as etapas precisam ser 0, 0-1 ou 0-1-2 sem buracos (tem {sorted(e)})")
    if not tres:
        erros.append("nenhuma linha com 3 etapas (0, 1 e 2): a meta de Água precisa delas")

    caps = RAIZ / "capsulas.csv"
    configuradas = set()
    if caps.exists():
        with open(caps, newline="", encoding="utf-8-sig") as f:
            for i, r in enumerate(csv.DictReader(f), start=2):
                try:
                    n = int(r.get("numero") or 0)
                except ValueError:
                    erros.append(f"capsulas.csv linha {i}: numero precisa ser de 1 a 12"); continue
                if not 1 <= n <= N_CAPSULAS:
                    erros.append(f"capsulas.csv linha {i}: numero precisa ser de 1 a 12"); continue
                for col in ("fechada", "abrindo", "fechando"):
                    img = (r.get(col) or "").strip()
                    if not img:
                        continue
                    if not CAMINHO_OK.match(img) or ".." in img:
                        erros.append(f"capsulas.csv linha {i}: {col} “{img}” precisa estar dentro de artes/")
                    elif not (RAIZ / img).exists():
                        erros.append(f"capsulas.csv linha {i}: o arquivo {img} não existe (confira maiúsculas e minúsculas)")
                    elif col == "fechada":
                        configuradas.add(n)
                for col in ("ms_abrir", "ms_fechar"):
                    v = (r.get(col) or "").strip()
                    if v and not v.isdigit():
                        erros.append(f"capsulas.csv linha {i}: {col} precisa ser um número em milissegundos (ex.: 1200)")
    for n in range(1, N_CAPSULAS + 1):
        if n in configuradas:
            continue
        if not any((RAIZ / "artes" / "capsulas" / f"{n}.{e}").exists() for e in ("png", "gif")):
            avisos.append(f"cápsula {n}: sem imagem, vai usar o desenho padrão")

    print(f"{len(linhas)} criaturas · {len(por_linha)} linhas evolutivas · {len(tres)} com 3 etapas (Água)")
    for a in avisos: print("aviso:", a)
    for e in erros: print("ERRO:", e)
    sys.exit(1 if erros else 0)

if __name__ == "__main__":
    main()
