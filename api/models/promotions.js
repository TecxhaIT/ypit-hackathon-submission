'use strict';

const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class promotions extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.StudentRecords,{foreignKey:'student_id'})
      this.belongsTo(models.grade_levels,{foreignKey:'from_class',as:"fromClass"})
      this.belongsTo(models.grade_levels,{foreignKey:'to_class',as:"toClass"})
    }
  }
  promotions.init({
    school_id: DataTypes.INTEGER,
    student_id: DataTypes.INTEGER,
    from_class: DataTypes.INTEGER,
    from_section: DataTypes.INTEGER,
    to_class: DataTypes.INTEGER,
    to_section: DataTypes.INTEGER,
    grad: DataTypes.TINYINT,
    from_session: DataTypes.STRING,
    to_session: DataTypes.STRING,
    status: DataTypes.STRING,
    owner_id:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'promotions',
    tableName: "promotions"

  });
return promotions;
}