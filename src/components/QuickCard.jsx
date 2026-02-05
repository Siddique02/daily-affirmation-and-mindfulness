function QuickCard({ title, desc, icon, onClick }) {
  return (
    <button
      onClick={onClick}
      className="bg-pink-300/40 border-2 border-pink-400 rounded-xl p-6 text-left
                 hover:scale-[1.03] hover:shadow-xl transition-all duration-300 cursor-pointer"
    >
      <div className="text-3xl mb-3">{icon}</div>
      <h4 className="text-lg font-bold text-black/60">{title}</h4>
      <p className="text-black/40 mt-1">{desc}</p>
    </button>
  );
}

export default QuickCard;
