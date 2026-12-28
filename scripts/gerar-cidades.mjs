/* Gera src/conteudo/cidades.json: os destinos mais procurados, com o nome em
   português, para a busca da página de anúncio (/lp) responder na hora.
   A busca aberta do OpenStreetMap não entende bem os nomes em português
   ("Londres" traz uma vila na Argentina). As outras cidades vêm de /api/cidades.
   Uso: node scripts/gerar-cidades.mjs   (1 consulta por segundo no Nominatim; leva uns 3 min)
   Confira a lista impressa: nome, região, país. */
import { writeFileSync } from "node:fs";

/* os destinos verificados do app (ids de DESTINOS em conteudo/site.ts): aqui só para saber onde ficam */
const CURADORIA = { paris: "Paris, França", "gramado-canela": "Gramado, Rio Grande do Sul", roma: "Roma, Itália", amsterda: "Amsterdã, Países Baixos", "nova-york": "Nova York, Estados Unidos", fortaleza: "Fortaleza, Ceará", florenca: "Florença, Itália", lisboa: "Lisboa, Portugal", "buenos-aires": "Buenos Aires, Argentina", "rio-de-janeiro": "Rio de Janeiro, Brasil" };

const POPULARES = `Londres, Reino Unido|Edimburgo, Escócia|Dublin, Irlanda|Porto, Portugal|Sintra, Portugal|Fátima, Portugal|Coimbra, Portugal|Funchal, Portugal|Braga, Portugal|Barcelona, Espanha|Sevilha, Espanha|Granada, Espanha|Valência, Espanha|Toledo, Espanha|Santiago de Compostela, Espanha|Nice, França|Lyon, França|Marselha, França|Bordeaux, França|Estrasburgo, França|Lourdes, França|Mônaco, Mônaco|Veneza, Itália|Milão, Itália|Nápoles, Itália|Verona, Itália|Bolonha, Itália|Pisa, Itália|Siena, Itália|Turim, Itália|Palermo, Itália|Sorrento, Itália|Berlim, Alemanha|Munique, Alemanha|Frankfurt, Alemanha|Hamburgo, Alemanha|Colônia, Alemanha|Viena, Áustria|Salzburgo, Áustria|Zurique, Suíça|Genebra, Suíça|Lucerna, Suíça|Interlaken, Suíça|Zermatt, Suíça|Bruxelas, Bélgica|Bruges, Bélgica|Praga, República Tcheca|Budapeste, Hungria|Cracóvia, Polônia|Varsóvia, Polônia|Copenhague, Dinamarca|Estocolmo, Suécia|Oslo, Noruega|Reykjavik, Islândia|Atenas, Grécia|Santorini, Grécia|Mykonos, Grécia|Istambul, Turquia|Göreme, Turquia|Dubrovnik, Croácia|Split, Croácia|Dubai, Emirados Árabes Unidos|Abu Dhabi, Emirados Árabes Unidos|Doha, Catar|Jerusalém, Israel|Tel Aviv, Israel|Cairo, Egito|Marraquexe, Marrocos|Casablanca, Marrocos|Cidade do Cabo, África do Sul|Joanesburgo, África do Sul|Tóquio, Japão|Quioto, Japão|Osaka, Japão|Seul, Coreia do Sul|Pequim, China|Xangai, China|Hong Kong|Bangkok, Tailândia|Phuket, Tailândia|Singapura|Ubud, Indonésia|Nova Délhi, Índia|Malé, Maldivas|Sydney, Austrália|Melbourne, Austrália|Orlando, Flórida, Estados Unidos|Miami, Flórida, Estados Unidos|Las Vegas, Estados Unidos|Los Angeles, Estados Unidos|São Francisco, Califórnia, Estados Unidos|Chicago, Estados Unidos|Boston, Estados Unidos|Washington, D.C., Estados Unidos|San Diego, Estados Unidos|Nova Orleans, Estados Unidos|Toronto, Canadá|Montreal, Canadá|Vancouver, Canadá|Quebec, Canadá|Cancún, México|Cidade do México, México|Playa del Carmen, México|Tulum, México|Havana, Cuba|Bogotá, Colômbia|Cartagena, Colômbia|Lima, Peru|Cusco, Peru|Santiago, Chile|San Pedro de Atacama, Chile|Valparaíso, Chile|Montevidéu, Uruguai|Punta del Este, Uruguai|Colonia del Sacramento, Uruguai|Bariloche, Argentina|Mendoza, Argentina|Ushuaia, Argentina|El Calafate, Argentina|La Paz, Bolívia|Uyuni, Bolívia|São Paulo, Brasil|Salvador, Bahia|Porto Seguro, Bahia|Itacaré, Bahia|Lençóis, Bahia|Recife, Pernambuco|Fernando de Noronha, Pernambuco|Olinda, Pernambuco|Maceió, Alagoas|Maragogi, Alagoas|Natal, Rio Grande do Norte|Tibau do Sul, Rio Grande do Norte|João Pessoa, Paraíba|Aracaju, Sergipe|São Luís, Maranhão|Barreirinhas, Maranhão|Jijoca de Jericoacoara, Ceará|Belém, Pará|Santarém, Pará|Manaus, Amazonas|Brasília, Distrito Federal|Goiânia, Goiás|Caldas Novas, Goiás|Alto Paraíso de Goiás, Goiás|Pirenópolis, Goiás|Bonito, Mato Grosso do Sul|Cuiabá, Mato Grosso|Belo Horizonte, Minas Gerais|Ouro Preto, Minas Gerais|Tiradentes, Minas Gerais|Capitólio, Minas Gerais|Vitória, Espírito Santo|Búzios, Rio de Janeiro|Paraty, Rio de Janeiro|Petrópolis, Rio de Janeiro|Angra dos Reis, Rio de Janeiro|Arraial do Cabo, Rio de Janeiro|Cabo Frio, Rio de Janeiro|Campos do Jordão, São Paulo|Ilhabela, São Paulo|Ubatuba, São Paulo|Aparecida, São Paulo|Olímpia, São Paulo|Santos, São Paulo|Curitiba, Paraná|Foz do Iguaçu, Paraná|Florianópolis, Santa Catarina|Balneário Camboriú, Santa Catarina|Penha, Santa Catarina|Blumenau, Santa Catarina|Bombinhas, Santa Catarina|Porto Alegre, Rio Grande do Sul|Bento Gonçalves, Rio Grande do Sul|Cambará do Sul, Rio Grande do Sul|Torres, Rio Grande do Sul`.split("|");

/* a consulta com o nome em português acha outro lugar: [nome na tela, consulta, país se for outro] */
const ESPECIAIS = [
  ["Madri", "Madrid, España"],
  ["Palma de Maiorca", "Palma, Illes Balears"],
  ["Assis", "Assisi, Perugia"],
  ["Helsinque", "Helsinki, Suomi"],
  ["Punta Cana", "Punta Cana, La Altagracia"],
  ["Cidade do Panamá", "Ciudad de Panamá, Panamá"],
  ["San Andrés", "San Andrés, Archipiélago de San Andrés, Providencia y Santa Catalina"],
  ["Aruba", "Oranjestad, Aruba", "AW"],
  ["Curaçao", "Willemstad, Curaçao", "CW"],
  ["Porto de Galinhas", "osm:N253251568"],
  ["Monte Verde", "Monte Verde, Camanducaia"],
];

const pais = new Intl.DisplayNames(["pt-BR"], { type: "region" });
const LETRA = { node: "N", way: "W", relation: "R" };
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
const arred = (n) => Math.round(Number(n) * 1e4) / 1e4;

async function achar(q) {
  /* a busca por nome acha a praia, que o app não aceita como cidade: vai pelo código do lugar */
  if (q.startsWith("osm:")) {
    await espera(1150);
    const r = await fetch(`https://nominatim.openstreetmap.org/lookup?format=jsonv2&addressdetails=1&accept-language=pt-BR&osm_ids=${q.slice(4)}`, { headers: { "User-Agent": "travel-city-list/1.0" } });
    return (await r.json())[0] ?? null;
  }
  for (const extra of ["&featureType=city", ""]) {
    await espera(1150);
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=1&accept-language=pt-BR&q=${encodeURIComponent(q)}${extra}`, { headers: { "User-Agent": "travel-city-list/1.0" } });
    if (!r.ok) throw new Error(`${q}: ${r.status}`);
    const [i] = await r.json();
    if (i) return i;
  }
  return null;
}

const curadoria = {};
const populares = [];
for (const [id, q, nome, outroPais] of [...Object.entries(CURADORIA), ...POPULARES.map((q) => [null, q]), ...ESPECIAIS.map(([nome, q, p]) => [null, q, nome, p])]) {
  const i = await achar(q);
  if (!i) {
    console.log("NÃO ACHEI", q);
    continue;
  }
  const a = i.address ?? {};
  const codigo = outroPais ?? (a.country_code ?? "").toUpperCase();
  /* a região só ajuda no Brasil e nos Estados Unidos; nos outros vem em língua local */
  const regiao = ["BR", "US"].includes(codigo) ? (a.state ?? "") : "";
  const c = { osmRef: `${LETRA[i.osm_type]}${i.osm_id}`, nome: nome ?? q.split(",")[0], regiao, pais: pais.of(codigo), codigoPais: codigo, lat: arred(i.lat), lng: arred(i.lon) };
  if (c.regiao === c.nome) c.regiao = "";
  if (id) curadoria[id] = [c.lat, c.lng];
  else populares.push(c);
  console.log(`${id ?? "-"}\t${q}\t=> ${i.name} | ${c.regiao} | ${c.pais} | ${c.osmRef} ${i.category}/${i.type}/${i.addresstype}`);
}
writeFileSync(new URL("../src/conteudo/cidades.json", import.meta.url), `{\n  "curadoria": ${JSON.stringify(curadoria)},\n  "populares": [\n${populares.map((c) => `    ${JSON.stringify(c)}`).join(",\n")}\n  ]\n}\n`);
console.log(`${populares.length} cidades`);
