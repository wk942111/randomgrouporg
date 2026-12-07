import type { RawNameData } from '../types';

/** 波兰语姓名；姓氏写作“男性形式/女性形式”，只有一种形式的不写斜杠 */
const data: RawNameData = {
  female: `
    Anna, Maria, Katarzyna, Małgorzata, Agnieszka, Barbara, Ewa, Krystyna, Elżbieta, Magdalena,
    Joanna, Aleksandra, Monika, Zofia, Julia, Zuzanna, Hanna, Maja, Lena, Alicja, Oliwia, Natalia,
    Karolina, Wiktoria, Martyna, Teresa, Danuta, Irena, Halina, Helena, Jadwiga, Beata, Dorota,
    Marta, Renata, Iwona, Grażyna, Justyna, Paulina, Sylwia, Aneta, Weronika, Patrycja, Kinga,
    Emilia, Gabriela, Amelia, Antonina, Laura, Nikola, Urszula, Jolanta, Izabela, Dominika
  `,
  male: `
    Jan, Andrzej, Piotr, Krzysztof, Stanisław, Tomasz, Paweł, Marcin, Michał, Marek, Grzegorz,
    Józef, Łukasz, Adam, Zbigniew, Jerzy, Tadeusz, Mateusz, Dariusz, Mariusz, Wojciech, Ryszard,
    Jakub, Henryk, Robert, Rafał, Kazimierz, Jacek, Maciej, Kamil, Janusz, Marian, Mirosław,
    Jarosław, Sławomir, Dawid, Wiesław, Artur, Zygmunt, Damian, Patryk, Sebastian, Daniel,
    Przemysław, Antoni, Franciszek, Filip, Aleksander, Szymon, Mikołaj, Leon, Igor, Bartosz, Karol,
    Hubert
  `,
  surnames: `
    Nowak, Kowalski/Kowalska, Wiśniewski/Wiśniewska, Wójcik, Kowalczyk, Kamiński/Kamińska,
    Lewandowski/Lewandowska, Zieliński/Zielińska, Szymański/Szymańska, Woźniak, Dąbrowski/Dąbrowska,
    Kozłowski/Kozłowska, Jankowski/Jankowska, Mazur, Wojciechowski/Wojciechowska,
    Kwiatkowski/Kwiatkowska, Krawczyk, Kaczmarek, Piotrowski/Piotrowska, Grabowski/Grabowska, Zając,
    Pawłowski/Pawłowska, Michalski/Michalska, Król, Wieczorek, Jabłoński/Jabłońska, Wróbel,
    Nowakowski/Nowakowska, Majewski/Majewska, Olszewski/Olszewska, Stępień, Malinowski/Malinowska,
    Jaworski/Jaworska, Adamczyk, Dudek, Nowicki/Nowicka, Pawlak, Górski/Górska, Witkowski/Witkowska,
    Walczak, Sikora, Baran, Rutkowski/Rutkowska, Michalak, Szewczyk, Ostrowski/Ostrowska,
    Tomaszewski/Tomaszewska, Pietrzak, Zalewski/Zalewska, Wróblewski/Wróblewska, Marciniak,
    Jasiński/Jasińska, Zawadzki/Zawadzka, Bąk, Jakubowski/Jakubowska, Sadowski/Sadowska, Duda,
    Włodarczyk, Wilk, Chmielewski/Chmielewska, Borkowski/Borkowska, Sokołowski/Sokołowska,
    Szczepański/Szczepańska, Sawicki/Sawicka, Kucharski/Kucharska, Lis, Maciejewski/Maciejewska,
    Kubiak, Kalinowski/Kalinowska, Mazurek, Wysocki/Wysocka, Kołodziej, Czarnecki/Czarnecka,
    Urbański/Urbańska, Laskowski/Laskowska
  `,
};

export default data;
