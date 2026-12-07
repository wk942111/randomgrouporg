import type { RawNameData } from '../types';

/** 荷兰语姓名（前缀 de、van 等保持小写，单独显示姓时首字母大写） */
const data: RawNameData = {
  female: `
    Maria, Johanna, Anna, Cornelia, Elisabeth, Wilhelmina, Hendrika, Petronella, Emma, Julia, Mila,
    Tess, Sophie, Zoë, Sara, Nora, Yara, Eva, Liv, Lotte, Fleur, Anouk, Sanne, Lisa, Femke, Marieke,
    Esther, Ingrid, Monique, Petra, Saskia, Marloes, Ilse, Iris, Roos, Maud, Fenna, Lieke, Evi,
    Noor, Hanneke, Marijke, Annemarie, Linda, Mirjam, Wendy, Daphne, Willemijn, Jasmijn, Floor,
    Nienke, Manon, Merel, Carolien
  `,
  male: `
    Johannes, Jan, Cornelis, Hendrik, Willem, Pieter, Gerrit, Petrus, Jacobus, Dirk, Daan, Sem,
    Lucas, Levi, Finn, Noah, Luuk, Bram, Milan, Lars, Jesse, Thijs, Sander, Jeroen, Bas, Maarten,
    Wouter, Ruben, Joost, Koen, Niels, Rick, Stefan, Martijn, Mark, Erik, Frank, Peter, Hans, Kees,
    Henk, Piet, Teun, Gijs, Sven, Jurre, Floris, Tijn, Joris, Tim, Tom, Pim, Hugo, Olaf, Rutger
  `,
  surnames: `
    de Jong, Jansen, de Vries, van den Berg, van Dijk, Bakker, Janssen, Visser, Smit, Meijer,
    de Boer, Mulder, de Groot, Bos, Vos, Peters, Hendriks, van Leeuwen, Dekker, Brouwer, de Wit,
    Dijkstra, Smits, de Graaf, van der Meer, van der Linden, Kok, Jacobs, de Haan, Vermeulen,
    van den Heuvel, van der Veen, van den Broek, de Bruijn, de Bruin, van der Heijden, Schouten,
    van Beek, Willems, van Vliet, van de Ven, Hoekstra, Maas, Verhoeven, Koster, van Dam,
    van der Wal, Prins, Blom, Huisman, Peeters, de Jonge, Kuipers, van Veen, Post, Kuiper, Veenstra,
    Kramer, van den Brink, Scholten, van Wijk, Postma, Martens, Vink, de Ruiter, Timmermans, Groen,
    Gerritsen, Jonker, van Loon
  `,
};

export default data;
